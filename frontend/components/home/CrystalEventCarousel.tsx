import { type CSSProperties, useEffect, useRef, useState, type PointerEvent } from "react";
import type { EventItem } from "@/lib/data/festivalData";
import { eventArt } from "@/lib/data/eventArt";
import Image from "next/image";
import { usePage } from "@/components/content/ContentProvider";
import { calm, gsap, useGSAP } from "@/app/about/motion";
import { selectEventBook } from "@/components/events/EventBook";
import { CrystalEventCard } from "./CrystalEventCard";
import styles from "./CrystalEvents.module.css";
import { useCrystalMotion } from "./crystalMotion";

function CarouselNavigation({ step }: { step: (delta: number) => void }) {
  return ([-1, 1] as const).map((dir) => (
    <button key={dir} className={dir < 0 ? styles.prev : styles.next}
      aria-label={dir < 0 ? "Previous event" : "Next event"} onClick={() => step(dir)}>
      <svg viewBox="0 0 64 48" aria-hidden="true">
        <path d="M2 24 17 3H61L52 24 61 45H17Z" fill="var(--ink)" stroke="currentColor" strokeWidth="2" />
        <path fill="currentColor" d="M2 24 17 3H61L22 9Z M2 24 22 39 17 45Z M52 24 61 45 49 38Z" />
        <path fill="white" opacity=".55" d="M2 24 17 3 22 9Z M17 45 22 39 61 45Z M61 3 52 24 49 10Z" />
        <path fill="#fff5dc" d="M19 24 36 12H45L33 24 45 36H36Z" />
      </svg>
    </button>
  ));
}

function Roster({ events, index, select }: {
  events: EventItem[]; index: number; select: (i: number) => void;
}) {
  const cursor = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const mark = cursor.current;
    const row = mark?.parentElement;
    if (!mark || !row) return;
    const place = (duration: number) => {
      const tile = row.children[index] as HTMLElement;
      gsap.to(mark, { x: tile.offsetLeft, width: tile.offsetWidth, duration, ease: "back.out(1.6)", overwrite: true });
    };
    place(calm() || !mark.dataset.placed ? 0 : 0.38);
    mark.dataset.placed = "true";
    let watching = false;
    const sizes = new ResizeObserver(() => { if (watching) place(0); watching = true; });
    sizes.observe(row);
    return () => sizes.disconnect();
  }, { dependencies: [index], revertOnUpdate: false });

  return (
    <div className={styles.roster}>
      {events.map((event, i) => {
        const { gem, accent, artwork } = eventArt(event);
        return (
          <button key={event.id} type="button" aria-label={`Show ${event.title}`} aria-current={i === index}
            style={{ "--gem": gem, "--accent": accent } as CSSProperties} onClick={() => select(i)}>
            <span><Image src={artwork} alt="" fill sizes="150px" draggable={false} /></span>
          </button>
        );
      })}
      <span ref={cursor} className={styles.cursor} aria-hidden="true"><b>1P</b></span>
    </div>
  );
}

export function CrystalEventCarousel({ events }: { events: EventItem[] }) {
  const [position, setPosition] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ start: number; startY: number; id: number; threshold: number; base?: number } | null>(null);
  const suppressClick = useRef(false);
  const count = events.length;
  const motion = useCrystalMotion(stage, position, count);
  const index = ((position % count) + count) % count;
  const half = Math.floor(count / 2);
  const offsetOf = (i: number) => (i - index + half + count) % count - half;
  const { accent, gem } = eventArt(events[index]);

  const root = useRef<HTMLDivElement>(null);
  const locking = useRef(false);
  const text = usePage("home");
  const current = events[index];
  const extras = [current.day, current.venue, current.teamSize, current.registrationStatus].filter(Boolean).join(", ");

  useGSAP(() => {
    if (calm()) return;
    const card = `[data-slot="${index}"]`;
    const inView = { trigger: root.current, toggleActions: "play pause resume pause" };
    gsap.fromTo(`${card} [data-plate]`, { scale: 1.35, rotation: -5 }, { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(2.4)", delay: 0.12, clearProps: "transform" });
    gsap.fromTo(`${card} [data-shine]`, { xPercent: 0 }, { xPercent: 270, duration: 0.95, ease: "power2.inOut", delay: 0.2 });
    gsap.fromTo(`${card} [data-lift]`, { y: 0 }, { y: -9, duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: -1, scrollTrigger: inView });
    gsap.fromTo(`${card} [data-glint]`, { scale: 0, rotation: 0, z: 30 }, { scale: 1, z: 30, rotation: 90, duration: 0.45, ease: "power2.out", yoyo: true, repeat: -1, repeatDelay: 1.1, stagger: { each: 0.55, repeat: -1, yoyo: true, repeatDelay: 1.1 }, scrollTrigger: inView });
    gsap.from("[data-hud] > *", { x: -26, opacity: 0, duration: 0.42, ease: "power3.out", stagger: 0.06, clearProps: "transform,opacity" });
  }, { scope: root, dependencies: [index], revertOnUpdate: true });

  useGSAP(() => {
    if (calm()) return;
    gsap.to("[data-rays]", { rotation: 360, duration: 140, ease: "none", repeat: -1, scrollTrigger: { trigger: root.current, toggleActions: "play pause resume pause" } });
  }, { scope: root });

  function open() {
    if (locking.current) return;
    const card = stage.current?.querySelector(`[data-slot="${index}"]`);
    if (!card || calm()) return selectEventBook(events[index].slug);
    locking.current = true;
    gsap.timeline({ onComplete: () => { locking.current = false; } })
      .to(card.querySelector("[data-lift]"), { scale: 0.93, duration: 0.1, ease: "power2.in" })
      .to(card.querySelector("[data-lift]"), { scale: 1.07, duration: 0.24, ease: "back.out(3)" })
      .fromTo(card.querySelector("[data-flash]"), { opacity: 0.95 }, { opacity: 0, duration: 0.4, ease: "power2.out" }, 0.1)
      .fromTo("[data-ring]", { scale: 0.35, opacity: 1 }, { scale: 1.5, opacity: 0, duration: 0.55, ease: "power3.out" }, 0.1)
      .call(() => selectEventBook(events[index].slug), undefined, 0.4)
      .to(card.querySelector("[data-lift]"), { scale: 1, duration: 0.3, ease: "power2.out" }, 0.45);
  }

  function step(delta: number) {
    setPosition((value) => value + delta);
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
        const direction = Math.sign(total);
        setPosition((value) => value + direction);
      }
    }
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, []);

  function move(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.start;
    if (!suppressClick.current) {
      if (Math.abs(dx) <= gesture.threshold || Math.abs(dx) <= Math.abs(event.clientY - gesture.startY)) return;
      suppressClick.current = true;
      gesture.base = motion.beginDrag();
      event.currentTarget.dataset.dragging = "true";
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const offset = Math.tanh(dx / 300);
    motion.moveDrag((gesture.base ?? position) - offset);
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
    const dx = event.clientX - gesture.start;
    if (suppressClick.current && event.type === "pointerup" && Math.abs(dx) > 38) step(-Math.sign(dx));
    else if (suppressClick.current) motion.snapTo(position);
  }

  return (
    <div ref={root} className={styles.carousel} style={{ "--light": accent, "--ambient": gem } as CSSProperties} tabIndex={0} role="region"
      aria-label="Festival events" aria-roledescription="carousel"
      onKeyDown={(event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        event.currentTarget.focus({ preventScroll: true });
        step(event.key === "ArrowRight" ? 1 : -1);
      }}>
      <span className="sr-only" aria-live="polite">{events[index].title}, {index + 1} of {count}</span>
      <div className={styles.arena} aria-hidden="true">
        <span className={styles.rays} data-rays="" />
        <span className={styles.dots} />
        <span className={styles.podium} />
        <span className={styles.ring} data-ring="" />
      </div>
      <div className={styles.stage} ref={stage}
        style={{ "--target": position, "--count": count } as CSSProperties}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          suppressClick.current = false;
          const button = (event.target as Element).closest('button[aria-haspopup="dialog"]');
          button?.setPointerCapture(event.pointerId);
          drag.current = {
            start: event.clientX, startY: event.clientY, id: event.pointerId,
            threshold: button ? 12 : 7,
          };
        }}
        onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}
        onPointerLeave={finish}
        onClickCapture={(event) => {
          if (suppressClick.current && event.detail) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}>
        {events.map((event, i) => (
          <CrystalEventCard key={event.id} event={event} slot={i} offset={offsetOf(i)}
            select={() => step(offsetOf(i))} open={open} />
        ))}
      </div>
      <CarouselNavigation step={step} />
      <div className={styles.controls}>
        <div className={styles.brief} data-hud="" key={current.id}>
          <span className={styles.kind}>{current.category}</span>
          <span className={styles.about}>{current.shortDescription}</span>
          {extras && <span className={styles.about}>{extras}</span>}
        </div>
        <Roster events={events} index={index} select={(i) => step(offsetOf(i))} />
        <button type="button" className={styles.confirm} aria-haspopup="dialog" aria-label={`Select ${current.title}`} onClick={open}>{text.select}</button>
      </div>
    </div>
  );
}
