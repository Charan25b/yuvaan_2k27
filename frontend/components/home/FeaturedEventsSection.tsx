"use client";

import Link from "next/link";
import { useScrollReveal } from "@/components/effects/useScrollReveal";
import { Container } from "@/components/ui/Container";
import { EVENTS_DATA } from "@/lib/data/festivalData";
import { CrystalEventCarousel } from "./CrystalEventCarousel";
import styles from "./CrystalEvents.module.css";

function EventsHeading() {
  return (
    <Container className="w-full">
      <div className={styles.heading}>
        <h2 className={styles.splash}>
          <svg viewBox="0 0 620 104" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <pattern id="events-dots" width="8" height="8" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.45" />
                <circle cx="6" cy="6" r="1.45" />
              </pattern>
              <path id="events-panel" d="M10 20 81 23 54 6 181 19 501 13 556 4 541 17 611 10 585 41 613 38 566 70 586 83 480 78 508 96 389 83 96 89 31 100 47 82 7 86 32 54 14 55 36 41Z" />
            </defs>
            <use href="#events-panel" fill="#e42222" stroke="#100b0c" strokeWidth="4" vectorEffect="non-scaling-stroke" />
            <use href="#events-panel" fill="url(#events-dots)" opacity=".25" />
            <path fill="#ff4c28" d="M42 39 164 22 540 19 517 37 190 58 33 75Z" />
            <path fill="#970c1a" d="M266 81 526 55 570 68 492 70 544 74Z" />
            <path d="M8 70 45 43 37 55ZM549 58 592 44 581 53ZM88 79 220 75 122 83Z" />
          </svg>
          <span>Featured Festival Events</span>
        </h2>
        <Link href="/events" className={styles.allEvents}>
          View All Events
          <svg viewBox="0 0 32 24" aria-hidden="true">
            <path fill="currentColor" d="M1 9H19L13 2H20L31 12 20 22H13L19 15H1Z" />
          </svg>
        </Link>
      </div>
    </Container>
  );
}

export function FeaturedEventsSection() {
  const section = useScrollReveal();

  return (
    <section ref={section} data-home-section="events" className={styles.section} aria-label="Featured Festival Events">
      <div className={styles.sky} aria-hidden="true">
        <svg className={styles.speedLines} viewBox="0 0 1400 380" preserveAspectRatio="none">
          <g id="events-rays">
            <path d="M0 36 527 294 0 53ZM0 94 317 225 0 102ZM138 0 529 259 163 0Z" />
            <path fill="#ffdf75" d="M0 62 417 248 0 71ZM0 113 267 212 0 124ZM343 0 598 269 362 0Z" />
          </g>
          <use href="#events-rays" transform="translate(1400 0) scale(-1 1)" />
        </svg>
      </div>
      <EventsHeading />
      <div className={styles.reveal}>
        <CrystalEventCarousel events={EVENTS_DATA} />
      </div>
    </section>
  );
}
