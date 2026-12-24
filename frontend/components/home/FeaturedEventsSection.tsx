"use client";

import { useEffect } from "react";
import Link from "next/link";
import { EventBook } from "@/components/events/EventBook";
import { useItems, usePage } from "@/components/content/ContentProvider";
import { EVENTS_DATA } from "@/lib/data/festivalData";
import { useScrollReveal } from "@/components/effects/useScrollReveal";
import { CrystalEventCarousel } from "./CrystalEventCarousel";
import styles from "./CrystalEvents.module.css";

export function FeaturedEventsSection() {
  const section = useScrollReveal();
  const events = useItems("events", EVENTS_DATA);
  const text = usePage("home");
  const site = usePage("site");

  useEffect(() => {
    const events = section.current;
    if (!events) return;
    const header = document.querySelector("header");
    let lastStop = -Infinity;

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

  if (!events.length) return null;

  return (
    <>
      <section ref={section} data-home-section="events" className={styles.section} aria-label="Featured Festival Events">
        <div className={styles.heading}>
          <div className={styles.splash}>
            <h2>{text.heading}</h2>
            <span>{site.dates}, {site.campus}</span>
          </div>
          <Link href="/events" className={styles.allEvents}>
            {text.allEvents}
            <svg viewBox="0 0 32 24" aria-hidden="true">
              <path fill="currentColor" d="M1 9H19L13 2H20L31 12 20 22H13L19 15H1Z" />
            </svg>
          </Link>
        </div>
        <div className={styles.reveal}>
          <CrystalEventCarousel events={events} />
        </div>
      </section>
      <EventBook events={events} />
    </>
  );
}
