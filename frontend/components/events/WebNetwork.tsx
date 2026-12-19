import { type RefObject, useLayoutEffect, useRef } from "react";
import { body, simulate, suspension, type Link, type Corners, type Grab, type Point } from "./physics";
import styles from "./ComicVault.module.css";

const between = (a: Point, b: Point, t: number): Point => ({
  x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t,
});
const xy = (p: Point) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

const spread = [0, .054, .136, .205, .31, .364, .453, .5, .56, .638, .74, .808, .855, .943, 1];
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const flight = 170;
const spreadDuration = 250;
const stagger = 62;
const rowDelay = 135;

function weave(books: Corners[], anchors: Point[], elapsed: number) {
  let cord = "", web = "", threads = "", heads = "";
  books.forEach(([left, right, bottomLeft, bottomRight], i) => {
    const column = i % anchors.length;
    const age = elapsed - column * stagger - Math.floor(i / anchors.length) * rowDelay;
    if (age <= 0) return;
    const parent = books[i - anchors.length];
    const start = parent ? between(parent[2], parent[3], .5) : anchors[column];
    const end = between(left, right, .5);
    if (end.y <= start.y) return;

    // The tip reaches the paper first. The strand then opens out from the impact.
    const travel = clamp(age / flight);
    const open = 1 - (1 - clamp((age - flight) / spreadDuration)) ** 3;
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    const neck = between(start, end, travel * (1 - open * Math.min(.52, 44 / length)));
    const bend = between(start, neck, .52);
    const curl = Math.sin(travel * Math.PI) * (column % 2 ? -8 : 8);
    bend.x += curl - (end.x - start.x) * Math.max(0, 1 - length / 115) * .28;
    cord += `M${xy(start)}Q${xy(bend)} ${xy(neck)}`;
    if (travel < 1) {
      heads += `M${xy(neck)}l0 .1`;
      return;
    }

    // The silk changes direction at the lip of the cover. Keep the loose ends
    // in the cover's own coordinates so they follow its tilt during a drag.
    let previousTail: Point | undefined;
    const tips = spread.map((u, j) => {
      const variation = Math.sin(i * 13 + j * 2.3);
      const edge = j === 0 || j === spread.length - 1;
      const target = edge ? u : u + variation * .019;
      const v = .5 + (target - .5) * open;
      const lip = between(left, right, v);
      const reach = Math.abs(v - .5) * 2;
      const control = between(neck, lip, .22 + variation * .07);
      control.y += (lip.y - neck.y) * (.34 + .31 * reach);
      const spoke = `M${xy(neck)}Q${xy(control)} ${xy(lip)}`;
      if (edge || j % 4 === 2) web += spoke;
      else threads += spoke;
      const depth = open * (.019 + .012 * variation + .066 * reach ** 4);
      const tail = between(lip, between(bottomLeft, bottomRight, v), depth);
      const sweep = between(lip, tail, .45);
      sweep.x += open * (variation * 3 - (v - .5) * 7);
      threads += `M${xy(lip)}Q${xy(sweep)} ${xy(tail)}`;
      if (previousTail && (reach > .64 || variation > .3)) {
        const drape = between(previousTail, tail, .46);
        drape.y += open * (3 + 6 * reach);
        threads += `M${xy(previousTail)}Q${xy(drape)} ${xy(tail)}`;
      }
      previousTail = tail;
      return (t: number) => between(between(neck, control, t), between(control, lip, t), t);
    });

    // Uneven cross-links sag between the stronger fibres, with open gaps.
    for (const radius of [.37, .56, .73, .9]) {
      let last = neck;
      tips.forEach((along, j) => {
        const point = along(radius + .058 * Math.sin(j * 4 + i + radius * 9));
        if (j && Math.sin(j * 7 + i + radius * 17) < .84) {
          const mid = between(last, point, .5);
          mid.y += open * (1 + Math.abs(point.x - last.x) * .25);
          threads += `M${xy(last)}Q${xy(mid)} ${xy(point)}`;
          if (radius === .9) {
            const hem = between(last, point, .58);
            hem.y += open * (10 + 4 * Math.sin(j + i));
            threads += `M${xy(last)}Q${xy(hem)} ${xy(point)}`;
          }
        }
        last = point;
      });
    }
  });
  return { cord, web, threads, heads };
}

// Nozzle centres in the transparent 900 × 300 prop sheet.
const shooterSheet = "/vault/shooters.webp";
const outlets = [147, 451, 752];
const nozzleY = 43;

function Shooters() {
  return outlets.map(x => (
    <g key={x} data-shooter="">
      <svg x="-44" y="-14" width="88" height="60"
        viewBox={`${x - 147} 51 294 200`} overflow="hidden">
        <image href={shooterSheet} width="900" height="300" />
      </svg>
    </g>
  ));
}

export function WebNetwork({ grid, count }: { grid: RefObject<HTMLUListElement | null>; count: number }) {
  const svg = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const list = grid.current;
    const network = svg.current;
    if (!list || !network) return;
    const [outline, strand, grip, crossThreads, tips] = network.querySelectorAll(":scope > path");
    const mountsOnBeam = network.querySelectorAll<SVGGElement>("[data-shooter]");
    const buttons = Array.from(list.querySelectorAll("button"));
    const mounts = buttons.map(button => button.parentElement!);
    const points = buttons.map(book => Array.from(book.querySelectorAll("[data-corner]")));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let states = buttons.map(body);
    let pointer: { id: number; index: number; start: Point; offset: Point } | null = null;
    let grab: Grab | null = null;
    let dragged = false;
    let anchors: Point[] = [];
    let links: Link[] = [];
    let launching = !reduced.matches;
    let launchTime: number | undefined;
    const sheet = new Image();
    sheet.src = shooterSheet;
    let ready = sheet.complete;
    if (!ready) {
      sheet.onload = sheet.onerror = () => {
        ready = true;
        schedule();
      };
    }
    let frame = 0;
    let last = 0;

    const draw = (time: number, initial = false) => {
      frame = 0;
      // The beam stays fixed as the books move below it.
      if (!anchors.length) {
        const columns = getComputedStyle(list).gridTemplateColumns.split(" ").length;
        links = suspension(mounts.map(mount =>
          list.offsetTop + mount.offsetTop + mount.offsetHeight / 2), columns);
        if (launching && initial) {
          states.forEach(({ position }, i) => {
            const row = Math.floor(i / columns);
            const side = i % columns;
            position.y = -24 - side * 3 - row * 5;
            position.x = (side % 2 ? -1 : 1) * (25 - (row % 3) * 8);
          });
          mounts.forEach((mount, i) => {
            const { x, y } = states[i].position;
            mount.style.translate = `${x}px ${y}px`;
          });
        }
        anchors = mounts.slice(0, columns).map(mount => ({
          x: mount.offsetLeft + mount.offsetWidth / 2, y: nozzleY,
        }));
        mountsOnBeam.forEach((shooter, i) => {
          const anchor = anchors[i];
          shooter.style.display = anchor ? "" : "none";
          if (anchor) shooter.setAttribute("transform", `translate(${anchor.x},0)`);
        });
      }
      // Start on a painted frame so hydration time cannot skip the shot.
      if (launching && ready && !initial) launchTime ??= time;
      const elapsed = launching && !reduced.matches && !pointer ? time - (launchTime ?? time) : Infinity;
      const releaseAt = flight + (anchors.length - 1) * stagger + 65;
      if (launching) {
        mountsOnBeam.forEach((shooter, i) => {
          const age = clamp((elapsed - i * stagger) / flight);
          const anchor = anchors[i];
          if (!anchor) return;
          const recoil = -3 * Math.sin(Math.PI * age);
          anchor.y = nozzleY + recoil;
          shooter.setAttribute("transform", `translate(${anchor.x},${recoil})`);
        });
        launching = elapsed < releaseAt + spreadDuration + (Math.ceil(buttons.length / anchors.length) - 1) * rowDelay;
      }
      mounts.forEach((mount, i) => {
        const { parent, length } = links[i];
        const dx = states[i].position.x - (states[parent]?.position.x ?? 0);
        const tilt = reduced.matches ? 0 : Math.max(-15, Math.min(15, -dx / length * 34));
        mount.style.rotate = tilt ? tilt + "deg" : "";
      });
      const origin = network.getBoundingClientRect();
      const books = points.map(group => group.map(point => {
        const box = point.getBoundingClientRect();
        return { x: box.left - origin.left, y: box.top - origin.top };
      }) as Corners);
      const dt = last ? Math.min(.064, Math.max(.001, (time - last) / 1000)) : 1 / 60;
      const previous = states.map(state => ({ ...state.position }));
      const moving = grab || states.some(({ position, velocity }) =>
        Math.hypot(position.x, position.y, velocity.x, velocity.y) > .3);
      if (moving && (!reduced.matches || grab)) {
        simulate(states, books, links, grab, elapsed < releaseAt ? 0 : dt, {
          // Reserve the full beam width so a swinging corner cannot clip any nozzle.
          top: nozzleY + 18,
          left: 12 - origin.left, right: document.documentElement.clientWidth - origin.left - 16,
          bottom: origin.height + 100,
        });
      } else if (elapsed >= releaseAt) {
        states = buttons.map(body);
        books.forEach((group, i) => group.forEach(p => {
          p.x -= previous[i].x;
          p.y -= previous[i].y;
        }));
      }
      mounts.forEach((mount, i) => {
        const { x, y } = states[i].position;
        mount.style.translate = x || y ? `${x}px ${y}px` : "";
      });
      const { cord, web, threads, heads } = weave(books, anchors, elapsed);
      tips.setAttribute("d", heads);
      outline.setAttribute("d", cord);
      strand.setAttribute("d", cord);
      grip.setAttribute("d", web);
      crossThreads.setAttribute("d", threads);
      last = 0;
      const settling = moving && (!reduced.matches || grab) && (!grab || states.some((state, i) =>
        Math.hypot(state.position.x - previous[i].x, state.position.y - previous[i].y) > .02));
      if ((launching ? ready : settling) ||
          list.getAnimations({ subtree: true }).some(a => a.playState === "running")) {
        last = time;
        schedule();
      }
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0 || pointer) return;
      dragged = false;
      const button = (e.target as Element).closest("button");
      if (!button) return;
      const index = buttons.indexOf(button);
      if (index < 0) return;
      const { x, y } = states[index].position;
      pointer = { id: e.pointerId, index, start: { x: e.pageX, y: e.pageY }, offset: { x, y } };
      button.setPointerCapture(e.pointerId);
    }
    function move(e: PointerEvent) {
      if (!pointer || e.pointerId !== pointer.id) return;
      const { index, start, offset } = pointer;
      const dx = e.pageX - start.x;
      const dy = e.pageY - start.y;
      if (!grab && Math.hypot(dx, dy) < 7) return;
      dragged = true;
      if (!grab) mounts[index].dataset.held = "";
      const w = mounts[index].offsetWidth;
      const h = mounts[index].offsetHeight;
      grab = { index, target: {
        x: Math.max(-w * .8, Math.min(w * .8, dx + offset.x)),
        y: Math.max(-h * .45, Math.min(h * .55, dy + offset.y)),
      } };
      schedule();
    }
    function release(e: PointerEvent) {
      if (!pointer || e.pointerId !== pointer.id) return;
      delete mounts[pointer.index].dataset.held;
      pointer = null;
      grab = null;
      schedule();
    }
    function click(e: MouseEvent) {
      if (dragged && e.detail > 0) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    const resize = new ResizeObserver(() => {
      anchors = [];
      schedule();
    });
    resize.observe(list);
    resize.observe(network);
    const changes = [
      "transitionrun", "transitionend", "transitioncancel",
      "focusin", "focusout", "pointerover", "pointerout",
    ];
    changes.forEach(name => list.addEventListener(name, schedule));
    list.addEventListener("pointerdown", down);
    list.addEventListener("pointermove", move);
    list.addEventListener("lostpointercapture", release);
    list.addEventListener("click", click, true);
    draw(performance.now(), true);
    list.setAttribute("data-ready", "");
    return () => {
      list.removeAttribute("data-ready");
      mounts.forEach(mount => {
        mount.style.translate = "";
        mount.style.rotate = "";
        delete mount.dataset.held;
      });
      sheet.onload = sheet.onerror = null;
      resize.disconnect();
      cancelAnimationFrame(frame);
      changes.forEach(name => list.removeEventListener(name, schedule));
      list.removeEventListener("pointerdown", down);
      list.removeEventListener("pointermove", move);
      list.removeEventListener("lostpointercapture", release);
      list.removeEventListener("click", click, true);
    };
  }, [grid, count]);

  return (
    <svg className={styles.webs} ref={svg} aria-hidden="true" strokeLinecap="round">
      <path stroke="#584b45" strokeWidth="4.5" />
      <path stroke="#fff5dc" strokeWidth="2.6" opacity=".93" />
      <path stroke="#fff5dc" strokeWidth="1.45" opacity=".83" />
      <path stroke="#ffefd1" strokeWidth=".85" opacity=".72" />
      <path stroke="#fff9e9" strokeWidth="5" />
      <Shooters />
    </svg>
  );
}
