import { useId, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import { selectEventBook } from "@/components/events/EventBook";
import { FESTIVAL_CAMPUS, FESTIVAL_DATES, type EventItem } from "@/lib/data/festivalData";
import { eventArt } from "@/lib/data/eventArt";
import styles from "./CrystalEvents.module.css";

function CrystalFacets({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" className={styles.facets} viewBox="0 0 460 560" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id + "-tint"} x2="0.35" y2="1">
          <stop stopColor="var(--accent)" stopOpacity=".82" />
          <stop offset=".38" stopColor="var(--gem)" stopOpacity=".62" />
          <stop offset=".62" stopColor="var(--base)" stopOpacity=".72" />
          <stop offset="1" stopColor="var(--gem)" stopOpacity=".88" />
        </linearGradient>
        {/* Cut faces share vertices along the outer silhouette and the inset window. */}
        <g id={id + "-cut"} stroke="var(--accent)" strokeOpacity=".32" strokeWidth=".7">
          <path fill="var(--accent)" fillOpacity=".65" d="M0 56 56 0 41 26Z M56 0 147 10 62 14 41 26Z M0 56 14 62 5 146Z M5 146 14 225 0 280Z" />
          <path fill="var(--gem)" fillOpacity=".8" d="M41 26 62 14 14 62Z M56 0 170 0 147 10Z M0 56 5 146 0 202Z M5 146 14 62 14 225Z" />
          <path fill="var(--base)" fillOpacity=".56" d="M0 56 41 26 14 62Z M147 10 230 14 62 14Z M5 146 0 202 0 280Z M14 225 14 280 0 280Z" />
          <path fill="white" fillOpacity=".32" d="M41 26 56 0 62 14Z M170 0 230 0 147 10Z M0 56 5 146 2 93Z M14 225 5 146 14 175Z" />
          <path fill="white" fillOpacity=".74" stroke="none" d="M0 56 56 0 24 37Z M56 0 142 0 63 3Z M14 62 41 26 22 49Z M5 146 0 280 1.2 196Z" />
        </g>
      </defs>
      <g id={id + "-rim"}>
        <path fill={`url(#${id}-tint)`} fillRule="evenodd"
          d="M0 56 56 0H404L460 56V504L404 560H56L0 504Z M14 62 62 14H398L446 62V498L398 546H62L14 498Z" />
        <use href={`#${id}-cut`} />
        <use href={`#${id}-cut`} transform="translate(460 0) scale(-1 1)" opacity=".74" />
        <use href={`#${id}-cut`} transform="translate(0 560) scale(1 -1)" opacity=".66" />
        <use href={`#${id}-cut`} transform="translate(460 560) scale(-1 -1)" opacity=".9" />
        <path d="M0 56 56 0H404L460 56V504L404 560H56L0 504Z M14 62 62 14H398L446 62V498L398 546H62L14 498Z"
          fill="none" stroke="var(--accent)" strokeWidth="1.5" />
        <path d="M0 137V56L56 0H170M460 405V504L404 560H336" fill="none" stroke="white" strokeWidth="1.6" />
      </g>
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
  slot: number;
  offset: number;
  select: () => void;
}

export function CrystalEventCard({ event, slot, offset, select }: CardProps) {
  const { accent, gem, base, artwork } = eventArt(event);
  const frameId = useId();
  const active = offset === 0;
  const distance = Math.abs(offset);
  const openBook = () => selectEventBook(event.slug);
  const colors = { "--accent": accent, "--gem": gem, "--base": base, "--slot": slot } as CSSProperties;

  return (
    <article className={styles.slot} data-distance={distance} style={colors}
      aria-hidden={!active} aria-label={event.title} aria-roledescription="slide"
      onPointerMove={active ? tilt : undefined} onPointerLeave={resetTilt}>
      <div className={styles.shadow} aria-hidden="true" />
      <svg aria-hidden="true" className={styles.reflection} viewBox="0 0 460 560" preserveAspectRatio="none">
        <path fill="var(--base)" d="M14 442H446V498L398 546H62L14 498Z" />
        <use href={`#${frameId}-rim`} />
      </svg>
      <button type="button" className={styles.select}
        aria-label={active ? `Open ${event.title} book` : `Show ${event.title}`}
        aria-haspopup={active ? "dialog" : undefined}
        tabIndex={active ? 0 : -1} onClick={active ? openBook : select} />
      <div className={styles.float}>
        <div className={styles.crystal}>
          <div className={styles.edges} aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <i key={i} />)}
          </div>
          <div className={styles.face}>
            <EventArtwork src={artwork} near={distance <= 1} />
            <div className={styles.tags}><span>{event.category}</span><span>{event.day ?? "Yuvaan ’27"}</span></div>
            <div className={styles.copy}>
              <h3 className={styles.title} data-long={event.title.length > 15}>
                {event.title}
              </h3>
              <p>{event.shortDescription}</p>
              <dl className={styles.facts}>
                <div><dt>Festival dates</dt><dd>{FESTIVAL_DATES}</dd></div>
                <div><dt>{event.venue ? "Venue" : "Campus"}</dt><dd>{event.venue ?? FESTIVAL_CAMPUS}</dd></div>
                {event.teamSize && <div><dt>Team size</dt><dd>{event.teamSize}</dd></div>}
                {event.registrationStatus && <div><dt>Registration</dt><dd>{event.registrationStatus}</dd></div>}
              </dl>
            </div>
          </div>
          <CrystalFacets id={frameId} />
        </div>
      </div>
    </article>
  );
}
