import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { EventItem } from "@/lib/data/festivalData";
import { eventArt } from "@/lib/data/eventArt";
import { usePage } from "@/components/content/ContentProvider";
import { calm, gsap, useGSAP } from "@/app/about/motion";
import { selectEventBook } from "@/components/events/EventBook";
import styles from "./EventSelect.module.css";

const colors = ({ page, pop }: { page: string; pop: string }) => ({ "--page": page, "--pop": pop }) as CSSProperties;

export function EventSelect({ events }: { events: EventItem[] }) {
  const [{ index, dir }, setChoice] = useState({ index: 0, dir: 1 });
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const shown = useRef(0);
  const text = usePage("home");

  const count = events.length;
  const at = index % count;
  const current = events[at];
  const art = eventArt(current);
  const details = [current.day, current.venue, current.teamSize, current.registrationStatus].filter(Boolean).join(", ");

  const step = (delta: number) => setChoice({ index: (at + delta + count) % count, dir: delta });
  const choose = (next: number) => { if (next !== at) setChoice({ index: next, dir: next > at ? 1 : -1 }); };
  const open = () => selectEventBook(current.slug);

  useGSAP(() => {
    if (shown.current === at) return;
    shown.current = at;
    if (calm()) return;
    gsap.timeline()
      .from("[data-figure]", { x: 70 * dir, autoAlpha: 0, duration: .55, ease: "power3.out", clearProps: "all" }, 0)
      .from("[data-text] > *", { x: 26 * dir, autoAlpha: 0, duration: .4, ease: "power3.out", stagger: .04, clearProps: "all" }, 0);
  }, { scope: root, dependencies: [at], revertOnUpdate: true });

  useEffect(() => {
    const list = row.current;
    const tile = list?.children[at];
    if (!list || !(tile instanceof HTMLElement)) return;
    list.scrollTo({ left: tile.offsetLeft - (list.clientWidth - tile.offsetWidth) / 2, behavior: calm() ? "auto" : "smooth" });
  }, [at]);

  function release(event: PointerEvent<HTMLButtonElement>) {
    const from = swipe.current;
    swipe.current = null;
    if (!from) return;
    const dx = event.clientX - from.x;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(event.clientY - from.y)) return;
    swiped.current = true;
    step(dx < 0 ? 1 : -1);
  }

  return (
    <div ref={root} className={styles.select} style={colors(art)} role="region" aria-label="Festival events" aria-roledescription="carousel"
      onKeyDown={(event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key === "ArrowRight") step(1);
        else if (event.key === "ArrowLeft") step(-1);
        else return;
        event.preventDefault();
      }}>
      <span className="sr-only" aria-live="polite">{current.title}, {at + 1} of {count}</span>

      <button type="button" className={styles.picture} aria-haspopup="dialog" aria-label={`Open ${current.title} book`}
        onPointerDown={(event) => { swiped.current = false; swipe.current = { x: event.clientX, y: event.clientY }; }}
        onPointerUp={release} onPointerCancel={() => { swipe.current = null; }}
        onClick={() => { if (!swiped.current) open(); swiped.current = false; }}>
        <span className={styles.frame}><Image key={art.scene} src={art.scene} alt="" fill unoptimized loading="eager" draggable={false} /></span>
        <span className={art.figure ? styles.figure : styles.photo} data-figure key={current.id}>
          <Image src={art.figure ?? art.artwork} alt="" fill unoptimized loading="eager" draggable={false} />
        </span>
      </button>

      <div className={styles.info}>
        <div className={styles.text} data-text key={current.id}>
          <span className={styles.kind}>{current.category}</span>
          <h3>{current.title}</h3>
          <p>{current.shortDescription}</p>
          {details && <p className={styles.details}>{details}</p>}
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.enter} aria-haspopup="dialog" aria-label={`${text.select}: ${current.title}`} onClick={open}>{text.select}</button>
          {count > 1 && ([-1, 1] as const).map((way) => (
            <button key={way} type="button" className={styles.arrow} aria-label={way < 0 ? "Previous event" : "Next event"} onClick={() => step(way)}>
              <svg viewBox="0 0 32 24" aria-hidden="true"><path fill="currentColor" d="M1 9H19L13 2H20L31 12 20 22H13L19 15H1Z" transform={way < 0 ? "matrix(-1 0 0 1 32 0)" : undefined} /></svg>
            </button>
          ))}
        </div>
      </div>

      {count > 1 && (
        <div ref={row} className={styles.row}>
          {events.map((event, i) => {
            const { page, pop, scene, figure, artwork } = eventArt(event);
            return (
              <button key={event.id} type="button" aria-label={`Show ${event.title}`} aria-current={i === at} style={colors({ page, pop })} onClick={() => choose(i)}>
                <span>
                  <Image src={scene} alt="" fill sizes="150px" draggable={false} />
                  <Image src={figure ?? artwork} alt="" fill sizes="150px" draggable={false} data-photo={!figure || undefined} />
                </span>
                <b>{event.title}</b>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
