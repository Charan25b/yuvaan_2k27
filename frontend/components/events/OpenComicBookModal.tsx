"use client";

import { type CSSProperties, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { eventArt } from "@/lib/data/eventArt";
import { usePage } from "@/components/content/ContentProvider";
import type { EventItem } from "@/lib/data/festivalData";
import { takesRegistrations } from "@/lib/registration";
import { ComicCover } from "./ComicCover";
import { RegisterButton } from "./RegisterButton";
import styles from "./OpenComicBookModal.module.css";

export interface OpenComicBookModalProps {
  event: EventItem;
  issueNumber: number;
  onClose: () => void;
}

function Masthead({ number }: { number: string }) {
  const site = usePage("site");
  return (
    <div className={styles.masthead}>
      <strong>Yuvaan ’{site.year.slice(-2)}</strong>
      <span aria-hidden="true">★ ★ ★</span>
      <span>Issue #{number}</span>
    </div>
  );
}

function EventDetails({ event, number }: { event: EventItem; number: string }) {
  const site = usePage("site");
  const schedule = [event.day, event.time].filter(Boolean).join(" · ");
  return (
    <section className={styles.page}>
      <div aria-hidden="true" className={styles.wear} />
      <Masthead number={number} />
      <div className={styles.reader} tabIndex={0} aria-label="Event information">
        <div className={styles.mobileArt}>
          <div className={styles.panel} />
        </div>
        <div className={styles.copy}>
          <span className={styles.category}>{event.category}</span>
          <h2 data-long={event.title.length > 14}>{event.title}</h2>
          <p className={styles.balloon}>{event.shortDescription}</p>
          <dl className={styles.facts}>
            <div><dt>When</dt><dd>{site.dates}{schedule && <small>{schedule}</small>}</dd></div>
            <div><dt>Where</dt><dd>{site.campus}{event.venue && <small>{event.venue}</small>}</dd></div>
            {event.teamSize && <div><dt>Team size</dt><dd>{event.teamSize}</dd></div>}
            {event.registrationStatus && <div><dt>Registration</dt><dd>{event.registrationStatus}</dd></div>}
          </dl>
          {event.rules?.length ? (
            <div className={styles.rules}>
              <h3>Event rules</h3>
              <ol>{event.rules.map((rule) => <li key={rule}>{rule}</li>)}</ol>
            </div>
          ) : (
            <p className={styles.note}>
              {schedule || event.registrationStatus ? "Event rules will be announced soon." :
                "Event timings, rules and registration details are yet to be announced."}
            </p>
          )}
          {takesRegistrations(event) && <RegisterButton slug={event.slug} />}
          <Link className={styles.contact} href="/contact">
            Contact the team <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function OpenComicBookModal({ event, issueNumber, onClose }: OpenComicBookModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const { artwork, ink, paper } = eventArt(event);
  const number = String(issueNumber).padStart(2, "0");

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const origin = document.activeElement?.closest('[aria-haspopup="dialog"]')?.getBoundingClientRect();
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();

    const cover = coverRef.current!.getBoundingClientRect();
    if (cover.width && cover.height && origin?.width && origin.height) {
      dialog.style.setProperty("--dx", (origin.x + origin.width / 2 - cover.x - cover.width / 2) + "px");
      dialog.style.setProperty("--dy", (origin.y + origin.height / 2 - cover.y - cover.height / 2) + "px");
      dialog.style.setProperty("--zoom", String(Math.min(1, origin.width / cover.width, origin.height / cover.height)));
    }
    dialog.dataset.phase = "closed";
    dialog.getBoundingClientRect();
    const frame = requestAnimationFrame(() => {
      if (dialog.dataset.phase === "closed") dialog.dataset.phase = "open";
    });
    return () => {
      cancelAnimationFrame(frame);
      delete dialog.dataset.phase;
      dialog.close();
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  function handleClose() {
    const dialog = dialogRef.current!;
    if (dialog.dataset.phase === "closing") return;
    dialog.dataset.phase = "closing";
    const turns = dialog.getAnimations({ subtree: true }).filter(a => a instanceof CSSTransition);
    void Promise.allSettled(turns.map(a => a.finished)).then(() => {
      if (dialog.open) onClose();
    });
  }

  return (
    <dialog ref={dialogRef} aria-label={`${event.title} event details`} className={styles.dialog}
      style={{ "--ink": ink, "--paper": paper, "--art": `url("${artwork}")` } as CSSProperties}
      onCancel={e => { e.preventDefault(); handleClose(); }}
      onClick={e => { if (e.target === e.currentTarget) handleClose(); }}>
      <div className={styles.stage}>
        <button type="button" className={styles.close} onClick={handleClose} aria-label="Close book">
          <span aria-hidden="true">×</span> Close book
        </button>
        <div className={styles.lift}>
          <div className={styles.book}>
            <EventDetails event={event} number={number} />
            <div className={styles.leaf} aria-hidden="true">
              <div className={styles.front} ref={coverRef}>
                <ComicCover event={event} artwork={artwork} issue={issueNumber} />
              </div>
              <div className={styles.inside}>
                <div className={styles.wear} />
                <Masthead number={number} />
                <div className={styles.panel} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
