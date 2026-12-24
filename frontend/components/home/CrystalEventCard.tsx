import { type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import { eventArt } from "@/lib/data/eventArt";
import type { EventItem } from "@/lib/data/festivalData";
import styles from "./CrystalEvents.module.css";

function EventArtwork({ src, near }: { src: string; near: boolean }) {
  return (
    <div className={styles.art}>
      <Image
        src={src} alt="" fill unoptimized draggable={false} preload={near}
        onLoad={({ currentTarget }) => { currentTarget.dataset.ready = "true"; }}
        onError={({ currentTarget }) => { currentTarget.dataset.ready = "error"; }}
      />
    </div>
  );
}

function tilt(event: PointerEvent<HTMLElement>) {
  if (event.buttons || event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
  const { currentTarget: card, clientX, clientY } = event;
  const box = card.getBoundingClientRect();
  const x = (clientX - box.left) / box.width;
  const y = (clientY - box.top) / box.height;
  card.style.setProperty("--mx", String(x - .5));
  card.style.setProperty("--my", String(y - .5));
}

function resetTilt(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty("--mx");
  event.currentTarget.style.removeProperty("--my");
}

interface CardProps {
  event: EventItem;
  slot: number;
  offset: number;
  select: () => void;
  open: () => void;
}

export function CrystalEventCard({ event, slot, offset, select, open }: CardProps) {
  const { accent, gem, base, artwork, crystal } = eventArt(event);
  const active = offset === 0;
  const distance = Math.abs(offset);
  const colors = { "--accent": accent, "--gem": gem, "--base": base, "--slot": slot } as CSSProperties;

  return (
    <article className={styles.slot} data-distance={distance} data-slot={slot} style={colors}
      aria-hidden={!active} aria-label={event.title} aria-roledescription="slide"
      onPointerMove={active ? tilt : undefined} onPointerLeave={resetTilt}>
      <div className={styles.shadow} aria-hidden="true" />
      <button type="button" className={styles.select}
        aria-label={active ? `Open ${event.title} book` : `Show ${event.title}`}
        aria-haspopup={active ? "dialog" : undefined}
        tabIndex={active ? 0 : -1} onClick={active ? open : select} />
      <div className={styles.float}>
        <div className={styles.lift} data-lift="">
          <div className={styles.crystal}>
            <span className={styles.back} aria-hidden="true"><Image src={crystal} alt="" fill unoptimized draggable={false} loading="eager" /></span>
            <div className={styles.face}>
              <EventArtwork src={artwork} near={distance <= 1} />
              <span className={styles.shine} data-shine="" aria-hidden="true" />
            </div>
            <span className={styles.frame} aria-hidden="true"><Image src={crystal} alt="" fill unoptimized draggable={false} loading="eager" /></span>
            <h3 className={styles.plate} data-plate=""><span data-long={event.title.length > 15 || undefined}>{event.title}</span></h3>
            {active && [0, 1, 2].map((i) => (
              <svg key={i} className={styles.glint} data-glint="" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0 23.5 16.5 40 20 23.5 23.5 20 40 16.5 23.5 0 20 16.5 16.5Z" /></svg>
            ))}
            <span className={styles.flash} data-flash="" aria-hidden="true" />
          </div>
        </div>
      </div>
    </article>
  );
}
