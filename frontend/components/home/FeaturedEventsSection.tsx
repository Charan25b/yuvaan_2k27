"use client";

import { useScrollReveal } from "@/components/effects/useScrollReveal";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { EVENTS_DATA } from "@/lib/data/festivalData";
import { CrystalEventCarousel } from "./CrystalEventCarousel";
import styles from "./CrystalEvents.module.css";

export function FeaturedEventsSection() {
  const section = useScrollReveal();

  return (
    <section ref={section} data-home-section="events" className={styles.section} aria-label="Featured Festival Events">
      <div className={styles.sky} aria-hidden="true" />
      <Container>
        <div data-reveal-part="" className="events-heading flex items-center justify-between gap-3">
          <SectionHeading title="Featured Festival Events" className="home-section-heading" />
          <Button href="/events" variant="gold" size="md" className="shrink-0">
            View All Events &rarr;
          </Button>
        </div>
      </Container>
      <div className={styles.reveal} data-reveal-part="">
        <CrystalEventCarousel events={EVENTS_DATA} />
      </div>
    </section>
  );
}
