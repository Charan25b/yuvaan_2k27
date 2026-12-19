"use client";

import { ComicCover } from "./ComicCover";
import { type CSSProperties, useRef } from "react";
import type { EventItem } from "@/lib/data/festivalData";
import { eventArt } from "@/lib/data/eventArt";
import { EventBook, selectEventBook } from "./EventBook";
import { WebNetwork } from "./WebNetwork";
import styles from "./ComicVault.module.css";

const poses = [
  [-4, 6], [2.5, -5], [4, 9], [3, 0], [-3.5, 8], [2, -6], [-3, 4], [4, -4],
];

function ComicBook({ event, index }: { event: EventItem; index: number }) {
  const { artwork, ink, paper } = eventArt(event);
  const [angle, shift] = poses[index % poses.length];
  const style = {
    "--ink": ink, "--paper": paper, "--tilt": angle + "deg", "--lift": shift + "px",
  } as CSSProperties;

  return (
    <li className={styles.mount} style={style}>
      <button type="button" className={styles.issue}
        aria-label={`Open ${event.title} book`} aria-haspopup="dialog"
        onClick={e => { e.currentTarget.focus({ preventScroll: true }); selectEventBook(event.slug); }}>
        <ComicCover event={event} artwork={artwork} issue={index + 1} lazy={index >= 3} />
        {/* These points move with the printed cover, including during perspective transforms. */}
        {["tl", "tr", "bl", "br"].map(corner => (
          <span key={corner} data-corner={corner} className={styles.corner} aria-hidden="true" />
        ))}
      </button>
    </li>
  );
}

export function ComicVault({ events }: { events: EventItem[] }) {
  const grid = useRef<HTMLUListElement>(null);
  return (
    <>
      <div className={styles.attic}>
        <h1 className="sr-only">Events</h1>
        <div className={styles.collection}>
          <ul ref={grid} className={styles.books} aria-label="Event comics">
            {events.map((event, index) => <ComicBook event={event} index={index} key={event.id} />)}
          </ul>
          <WebNetwork grid={grid} count={events.length} />
        </div>
      </div>
      <EventBook events={events} />
    </>
  );
}
