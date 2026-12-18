import { useId, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { FESTIVAL_CAMPUS, FESTIVAL_DATES, type EventItem } from "@/lib/data/festivalData";
import { eventArt } from "@/lib/data/eventArt";
import styles from "./CrystalEvents.module.css";

function CrystalFacets() {
  const edge = useId();
  return (
    <svg aria-hidden="true" className={styles.facets} viewBox="0 0 460 560" preserveAspectRatio="none">
      <defs>
        <g id={edge} stroke="#fff" strokeOpacity=".4" strokeWidth=".8">
          <path fill="var(--gem)" d="M1 58 54 5 230 0V19L60 22 19 65 21 294 1 270Z" />
          <path fill="var(--accent)" d="M1 58 54 5 41 35 19 65Z M54 5 170 17 83 22Z M1 142 19 65 21 294Z" />
          <path fill="white" opacity=".8" d="M1 58 41 35 15 57 2 120Z M54 5 230 0 162 9Z M21 294 9 217 20 140Z" />
          <path fill="var(--base)" opacity=".75" d="M54 5 60 22 41 35Z M19 65 1 142 7 72Z M1 142 21 294 1 270Z M230 0 170 17 230 19Z" />
          <path fill="white" opacity=".35" d="M1 270 11 194 1 142Z M60 22 54 5 131 14Z M41 35 60 22 19 65Z" />
        </g>
      </defs>
      <use href={`#${edge}`} />
      <use href={`#${edge}`} transform="translate(460 0) scale(-1 1)" />
      <use href={`#${edge}`} transform="translate(0 560) scale(1 -1)" />
      <use href={`#${edge}`} transform="translate(460 560) scale(-1 -1)" />
      <path fill="none" stroke="white" strokeWidth="2" d="M2 58 54 6 230 1 406 6 458 58V502L406 554 230 559 54 554 2 502Z" />
      <path fill="white" d="M36 0 40 30 72 35 40 39 36 70 32 39 3 35 32 30Z M441 431 444 454 465 457 444 460 441 482 438 460 416 457 438 454Z" />
    </svg>
  );
}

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
  offset: number;
  select: () => void;
}

export function CrystalEventCard({ event, offset, select }: CardProps) {
  const { accent, gem, base, artwork } = eventArt(event.slug);
  const active = offset === 0;
  const distance = Math.abs(offset);
  const href = `/events/${event.slug}`;
  const colors = { "--accent": accent, "--gem": gem, "--base": base, "--side": Math.sign(offset) } as CSSProperties;

  return (
    <article className={styles.slot} data-distance={distance} style={colors}
      aria-hidden={!active} aria-label={event.title} aria-roledescription="slide"
      onPointerMove={active ? tilt : undefined} onPointerLeave={resetTilt}>
      <div className={styles.float} inert={!active}>
        <div className={styles.crystal}>
          <div className={styles.face}>
            {distance <= 3 && <EventArtwork src={artwork} near={distance <= 1} />}
            <div className={styles.tags}><span>{event.category}</span><span>{event.day ?? "Yuvaan ’27"}</span></div>
            <div className={styles.copy}>
              <h3 className={styles.title} data-long={event.title.length > 15}>
                <Link href={href} tabIndex={active ? 0 : -1} draggable={false}>
                  {event.title}
                </Link>
              </h3>
              <p>{event.shortDescription}</p>
              <dl className={styles.facts}>
                <div><dt>Festival dates</dt><dd>{FESTIVAL_DATES}</dd></div>
                <div><dt>{event.venue ? "Venue" : "Campus"}</dt><dd>{event.venue ?? FESTIVAL_CAMPUS}</dd></div>
                {event.teamSize && <div><dt>Team size</dt><dd>{event.teamSize}</dd></div>}
                {event.registrationStatus && <div><dt>Registration</dt><dd>{event.registrationStatus}</dd></div>}
              </dl>
              <Link className={styles.rulebook} href={href} tabIndex={active ? 0 : -1} draggable={false}>
                {event.rules?.length ? "Read Event Rulebook" : "View Event Details"} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <CrystalFacets />
        </div>
      </div>
      {!active && <button className={styles.select} aria-label={`Show ${event.title}`} tabIndex={-1} onClick={select} />}
    </article>
  );
}
