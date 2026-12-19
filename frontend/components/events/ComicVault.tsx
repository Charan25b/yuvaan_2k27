"use client";

import Image from "next/image";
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
  const number = String(index + 1).padStart(2, "0");
  const style = {
    "--ink": ink, "--paper": paper, "--tilt": angle + "deg", "--lift": shift + "px",
  } as CSSProperties;

  return (
    <li className={styles.mount} style={style}>
      <button type="button" className={styles.issue}
        aria-label={`Open ${event.title} book`} aria-haspopup="dialog"
        onClick={() => selectEventBook(event.slug)}>
        <span className={styles.cover}>
          <span className={styles.photo}>
            <Image src={artwork} alt="" draggable={false} fill unoptimized loading={index < 3 ? "eager" : "lazy"} />
          </span>
          <span className={styles.banner}>
            <span className={styles.brand}>Yuvaan ’27</span>
            <span className={styles.number}>Issue <b>#{number}</b></span>
          </span>
          <span className={styles.title} data-long={event.title.length > 14}>
            {event.title}
          </span>
          <span className={styles.barcode} aria-hidden="true" />
          <span className={styles.spine} aria-hidden="true" />
        </span>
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
        <div className={styles.heading}>
          <h1>
            <svg viewBox="0 0 320 120" aria-hidden="true" preserveAspectRatio="none">
              <path d="M8 14 68 23 51 4 120 19 224 10 209 19 308 8 278 33 318 30 282 58 306 73 256 81 284 103 198 94 211 114 126 99 13 112 41 86 3 89 32 64 13 48 46 48Z" fill="#cf2921" stroke="#120b09" strokeWidth="5" />
              <path fill="#ff5329" d="M32 22 181 46 62 45Z M275 20 166 65 262 40Z M37 99 148 58 86 87Z" />
            </svg>
            <span>Events</span>
          </h1>
          <p>The Yuvaan Comic Vault</p>
        </div>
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
