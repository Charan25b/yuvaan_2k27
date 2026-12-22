"use client";

import { useEffect } from "react";
import Link from "next/link";
import { EventBook } from "@/components/events/EventBook";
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

  useEffect(() => {
    const events = section.current;
    if (!events) return;
    const header = document.querySelector("header");
    let lastStop = -Infinity;

    // A wheel burst can jump past a native touch snap in one tick.
    const stopAtEvents = (event: WheelEvent) => {
      if (document.querySelector("dialog[open]") || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      if (event.deltaY < 0) {
        lastStop = -Infinity;
        return;
      }
      if (event.timeStamp - lastStop < 160) {
        event.preventDefault();
        lastStop = event.timeStamp;
        return;
      }
      const remaining = events.getBoundingClientRect().top - (header?.offsetHeight ?? 0);
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      if (remaining <= 1 || event.deltaY * unit < remaining) return;
      event.preventDefault();
      lastStop = event.timeStamp;
      const smooth = remaining > 100 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollBy({ top: remaining, behavior: smooth ? "smooth" : "instant" });
    };

    window.addEventListener("wheel", stopAtEvents, { passive: false });
    return () => window.removeEventListener("wheel", stopAtEvents);
  }, [section]);

  if (!EVENTS_DATA.length) return null;

  return (
    <>
      <section ref={section} data-home-section="events" className={styles.section} aria-label="Featured Festival Events">
        <div className={styles.sky} aria-hidden="true">
          <svg className={styles.arcaneLines} viewBox="0 0 1400 820" preserveAspectRatio="xMidYMid slice">
            <g id="arcane-edge" fill="none" strokeWidth="1">
              {/* Outer chamfered framing trace */}
              <path d="M22 140V64L64 22H186" stroke="#b9c7df" strokeOpacity=".22" />
              <path d="M22 680V756L64 798H186" stroke="#b9c7df" strokeOpacity=".2" />
              {/* Subtle stepped edge geometry */}
              <path d="M0 248H58L94 284V476L58 512H0" stroke="#858de0" strokeOpacity=".2" />
              <path d="M0 302H34L54 322V438L34 458H0" stroke="#c94f5f" strokeOpacity=".18" />
              {/* Delicate partial arc near outer edge */}
              <path d="M-86 410A220 220 0 0 1 118 192" stroke="#d8b55d" strokeOpacity=".16" strokeDasharray="3 8" />
              <path d="M-64 410A196 196 0 0 0 112 606" stroke="#858de0" strokeOpacity=".15" />
              {/* Minimal diamond nodes */}
              <path d="M94 274l6 6-6 6-6-6Z" stroke="#d8b55d" strokeOpacity=".34" />
              <path d="M94 514l5 5-5 5-5-5Z" stroke="#c94f5f" strokeOpacity=".28" />
              <circle cx="58" cy="248" r="2" fill="#858de0" fillOpacity=".35" />
              <circle cx="186" cy="22" r="2" fill="#d8b55d" fillOpacity=".3" />
              <circle cx="186" cy="798" r="1.8" fill="#858de0" fillOpacity=".26" />
              {/* Subtle diagonal hairline */}
              <path d="M0 162L142 304" stroke="#b9c7df" strokeOpacity=".08" />
              <path d="M0 648L130 518" stroke="#b9c7df" strokeOpacity=".07" />
            </g>
            <use href="#arcane-edge" transform="translate(1400 0) scale(-1 1)" opacity=".88" />
          </svg>
        </div>
        <EventsHeading />
        <div className={styles.reveal}>
          <CrystalEventCarousel events={EVENTS_DATA} />
        </div>
      </section>
      <EventBook events={EVENTS_DATA} />
    </>
  );
}
