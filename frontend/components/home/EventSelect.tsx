import { type CSSProperties, useEffect, useRef, useState, type PointerEvent } from "react";
import type { EventItem } from "@/lib/data/festivalData";
import { eventArt } from "@/lib/data/eventArt";
import { usePage } from "@/components/content/ContentProvider";
import { calm, gsap, useGSAP } from "@/app/about/motion";
import { selectEventBook } from "@/components/events/EventBook";
import { EventPanel } from "./EventPanel";
import { EventRoster } from "./EventRoster";
import styles from "./EventSelect.module.css";

function Arrows({ step }: { step: (delta: number) => void }) {
  return ([-1, 1] as const).map((dir) => (
    <button key={dir} type="button" className={dir < 0 ? styles.prev : styles.next}
      aria-label={dir < 0 ? "Previous event" : "Next event"} onClick={() => step(dir)}>
      <svg viewBox="0 0 96 84" aria-hidden="true">
        <path fill="var(--ink)" d="M4 46 34 6 38 24 92 14 82 34 95 45 81 54 90 74 40 66 37 82Z" />
        <path fill="var(--red)" d="M15 45 31 23 33 33 80 25 73 36 82 45 73 51 78 63 35 56 33 65Z" />
        <path fill="var(--cream)" d="M17 45 30 28 32 37 78 29 72 35 33 43 32 49Z" />
      </svg>
    </button>
  ));
}

export function EventSelect({ events }: { events: EventItem[] }) {
  const [{ position, trail }, setMove] = useState({ position: 0, trail: [{ id: 0, at: 0, dir: 0 }] });
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ start: number; startY: number; id: number } | null>(null);
  const suppressClick = useRef(false);
  const entering = useRef(false);
  const shown = useRef(0);
  const text = usePage("home");

  const count = events.length;
  const wrap = (value: number) => ((value % count) + count) % count;
  const index = wrap(position);
  const half = Math.floor(count / 2);
  const offsetOf = (i: number) => wrap(i - index + half) - half;
  const current = events[index];
  const { page, pop } = eventArt(current);
  const details = [current.day, current.venue, current.teamSize, current.registrationStatus].filter(Boolean).join(", ");

  const step = (delta: number) => {
    if (delta) setMove((move) => {
      const at = move.position + delta;
      return { position: at, trail: [...move.trail.slice(-3), { id: move.trail[move.trail.length - 1].id + 1, at, dir: Math.sign(delta) }] };
    });
  };

  useGSAP(() => {
    if (shown.current === position) return;
    const dir = Math.sign(position - shown.current);
    shown.current = position;
    if (calm()) return;
    gsap.timeline()
      .fromTo("[data-active] [data-slam]", { x: 46 * dir, scale: .93 }, { x: 0, scale: 1, duration: .75, ease: "back.out(1.5)", clearProps: "transform" }, 0)
      .fromTo("[data-active] [data-burst]", { scale: .35, rotation: -8, opacity: 1 }, { scale: 1.25, rotation: 6, duration: .5, ease: "power3.out" }, .08)
      .to("[data-active] [data-burst]", { opacity: 0, duration: .22, ease: "power1.in" }, .36)
      .from("[data-hud] > *", { x: -26, opacity: 0, duration: .36, ease: "power3.out", stagger: .03, clearProps: "transform,opacity" }, 0);
  }, { scope: root, dependencies: [position], revertOnUpdate: true });

  function open() {
    if (entering.current) return;
    if (calm()) return selectEventBook(current.slug);
    entering.current = true;
    const q = gsap.utils.selector(stage);
    gsap.timeline({ onComplete: () => { entering.current = false; } })
      .to(q("[data-active] [data-slam]"), { scale: .97, duration: .12, ease: "power2.out" })
      .to(q("[data-active] [data-slam]"), { scale: 1.06, duration: .24, ease: "power2.out" })
      .fromTo(q("[data-active] [data-burst]"), { scale: .5, opacity: 1 }, { scale: 1.4, duration: .4, ease: "power3.out" }, .08)
      .call(() => selectEventBook(current.slug), undefined, .34)
      .to(q("[data-active] [data-burst]"), { opacity: 0, duration: .2 }, .34)
      .to(q("[data-active] [data-slam]"), { scale: 1, duration: .3, ease: "power2.out", clearProps: "transform" }, .4);
  }

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    let total = 0;
    let last = 0;
    let snapped = false;
    function wheel(event: WheelEvent) {
      const horizontal = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      if (event.ctrlKey || !horizontal || (!event.shiftKey && Math.abs(horizontal) <= Math.abs(event.deltaY))) return;
      event.preventDefault();
      if (event.timeStamp - last > 160 || Math.sign(horizontal) !== Math.sign(total)) {
        total = 0;
        snapped = false;
      }
      last = event.timeStamp;
      total += horizontal * (event.deltaMode === 1 ? 16 : 1);
      if (!snapped && Math.abs(total) >= 32) {
        snapped = true;
        step(Math.sign(total));
      }
    }
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, []);

  function pull(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.start;
    if (!suppressClick.current) {
      if (Math.abs(dx) <= 10 || Math.abs(dx) <= Math.abs(event.clientY - gesture.startY)) return;
      suppressClick.current = true;
      event.currentTarget.dataset.dragging = "true";
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    event.currentTarget.style.setProperty("--pull", `${(Math.tanh(dx / 180) * 34).toFixed(1)}px`);
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
    event.currentTarget.style.removeProperty("--pull");
    const dx = event.clientX - gesture.start;
    if (suppressClick.current && event.type === "pointerup" && Math.abs(dx) > 38) step(-Math.sign(dx));
  }

  function press(key: string) {
    if (key === "ArrowRight") step(1);
    else if (key === "ArrowLeft") step(-1);
    else if (key === "Home") step(offsetOf(0));
    else if (key === "End") step(offsetOf(count - 1));
    else return false;
    return true;
  }

  return (
    <div ref={root} className={styles.select} style={{ "--page": page, "--pop": pop } as CSSProperties} tabIndex={0} role="region"
      aria-label="Festival events" aria-roledescription="carousel"
      onKeyDown={(event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key === "Enter" && event.target === event.currentTarget) {
          event.preventDefault();
          open();
        } else if (press(event.key)) {
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
        }
      }}>
      <span className="sr-only" aria-live="polite">{current.title}, {index + 1} of {count}</span>
      <div className={styles.backdrop} aria-hidden="true">
        {trail.map(({ id, at, dir }) => {
          const { look, page, pop } = eventArt(events[wrap(at)]);
          return <span key={id} data-look={look} data-cut={dir || undefined} style={{ "--page": page, "--pop": pop } as CSSProperties} />;
        })}
      </div>
      <div className={styles.stage} ref={stage}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          suppressClick.current = false;
          drag.current = { start: event.clientX, startY: event.clientY, id: event.pointerId };
        }}
        onPointerMove={pull} onPointerUp={release} onPointerCancel={release}
        onClickCapture={(event) => {
          if (suppressClick.current && event.detail) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}>
        <div className={styles.field}>
          <div className={styles.spread} data-shake="">
            {events.map((event, i) => (
              <EventPanel key={event.id} event={event} offset={offsetOf(i)} select={() => step(offsetOf(i))} open={open} />
            ))}
          </div>
          {count > 1 && <Arrows step={step} />}
        </div>
      </div>
      <div className={styles.controls}>
        <div className={styles.brief} data-hud="" key={current.id}>
          <span className={styles.kind}>{current.category}</span>
          <h3 data-long={current.title.length > 15 || undefined}>{current.title}</h3>
          <p>{current.shortDescription}{details && <b>{details}</b>}</p>
        </div>
        <EventRoster events={events} index={index} select={(i) => step(offsetOf(i))} />
        <button type="button" className={styles.enter} aria-haspopup="dialog" aria-label={`${text.select}: ${current.title}`} onClick={open}>
          <span>{text.select}</span>
        </button>
      </div>
    </div>
  );
}
