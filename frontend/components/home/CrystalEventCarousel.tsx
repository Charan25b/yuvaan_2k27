import { type CSSProperties, useEffect, useRef, useState, type PointerEvent } from "react";
import type { EventItem } from "@/lib/data/festivalData";
import { eventArt } from "@/lib/data/eventArt";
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

function CrystalPagination({ events, index, select }: {
  events: EventItem[]; index: number; select: (i: number) => void;
}) {
  return (
    <div className={styles.pagination}>
      {events.map((event, i) => (
        <button key={event.id} aria-label={`Show ${event.title}`} aria-current={i === index}
          onClick={() => select(i)} />
      ))}
    </div>
  );
}

export function CrystalEventCarousel({ events }: { events: EventItem[] }) {
  // An unbounded position lets the arc cross the last/first seam in either direction.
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

  function step(delta: number) {
    setPosition((value) => value + delta);
  }

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    // Trackpad momentum sends many wheel events for one swipe.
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
    <div className={styles.carousel} style={{ "--light": accent, "--ambient": gem } as CSSProperties} tabIndex={0} role="region"
      aria-label="Festival events" aria-roledescription="carousel"
      onKeyDown={(event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        event.currentTarget.focus({ preventScroll: true });
        step(event.key === "ArrowRight" ? 1 : -1);
      }}>
      <span className="sr-only" aria-live="polite">{events[index].title}, {index + 1} of {count}</span>
      <div className={styles.platform} aria-hidden="true" />
      <div className={styles.stage} ref={stage}
        style={{ "--target": position, "--count": count } as CSSProperties}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          suppressClick.current = false;
          // Keep the press on the button as the card tilts. Only a horizontal
          // drag transfers capture to the stage and consumes the click.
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
            select={() => step(offsetOf(i))} />
        ))}
      </div>
      <div className={styles.controls}>
        <CarouselNavigation step={step} />
        <CrystalPagination events={events} index={index} select={(i) => step(offsetOf(i))} />
      </div>
    </div>
  );
}
