"use client";

import { useRef, type CSSProperties, type FocusEvent, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useItems, usePage } from "@/components/content/ContentProvider";
import { SPONSOR_LIST, type SponsorEntry } from "@/lib/data/sponsors";
import { gsap, useGSAP } from "../about/motion";
import { StarFlight } from "./StarFlight";
import styles from "./page.module.css";

const R2D2SpaceLayer = dynamic(() => import("@/components/effects/R2D2SpaceLayer").then((module) => module.R2D2SpaceLayer), { ssr: false });

const TIERS = [
  { id: "title", heading: "Title sponsor", tone: "yellow", holds: ["Title Sponsor"], each: 1 },
  { id: "powered", heading: "Powered by", tone: "cyan", holds: ["Powered By"], each: 2 },
  { id: "partners", heading: "Event & media partners", tone: "red", holds: ["Associate Partner", "Media & Beverage Partner"], each: 3 },
];
const FLIGHT = "(prefers-reduced-motion: no-preference) and (min-height: 560px)";
const split = <T,>(items: T[], size: number) => Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, i * size + size));

function Sponsor({ sponsor }: { sponsor: SponsorEntry }) {
  if (sponsor.secret) return <article className={styles.sponsor} data-secret=""><h3>To be announced</h3></article>;
  const mark = sponsor.logo
    ? <Image src={sponsor.logo} alt={sponsor.name} width={640} height={320} unoptimized className={styles.logo} />
    : sponsor.name;
  return (
    <article className={styles.sponsor}>
      <h3>{sponsor.link ? <a href={sponsor.link} target="_blank" rel="noreferrer" aria-label={`Visit ${sponsor.name}`}>{mark}</a> : mark}</h3>
      {sponsor.category && <p className={styles.category}>{sponsor.category}</p>}
      {sponsor.description && <p className={styles.description}>{sponsor.description}</p>}
    </article>
  );
}

export function SponsorsExperience() {
  const text = usePage("sponsors");
  const site = usePage("site");
  const sponsors = useItems("sponsors", SPONSOR_LIST);
  const root = useRef<HTMLDivElement>(null);
  const tiers = TIERS.map((tier) => ({ ...tier, members: sponsors.filter((sponsor) => tier.holds.includes(sponsor.tier)) })).filter((tier) => tier.members.length > 0);
  const named = tiers.filter((tier) => tier.members.some((sponsor) => !sponsor.secret));
  const waiting = tiers.filter((tier) => !named.includes(tier));

  const stops: { id: string; body: ReactNode }[] = [
    ...named.flatMap(({ id, heading, tone, members, each }) => split(members, each).map((group, part) => ({
      id: `${id}-${part}`,
      body: (
        <section className={styles.tier} data-tone={tone} data-tier={id} aria-label={heading} data-r2-block>
          <h2>{heading}</h2>
          <i className={styles.blade} data-blade="" aria-hidden="true" />
          <div className={styles.members} style={{ "--n": group.length } as CSSProperties}>{group.map((sponsor) => <Sponsor key={sponsor.id} sponsor={sponsor} />)}</div>
        </section>
      ),
    }))),
    ...(waiting.length > 0 ? [{
      id: "waiting",
      body: (
        <ul className={styles.waiting}>
          {waiting.map(({ id, heading, tone }) => (
            <li key={id} data-tone={tone}>
              <h2 data-r2-block>{heading}</h2>
              <i className={styles.blade} data-blade="" aria-hidden="true" />
              <p>To be announced</p>
            </li>
          ))}
        </ul>
      ),
    }] : []),
    {
      id: "join",
      body: (
        <section className={styles.join} data-r2-block aria-labelledby="sponsor-contact-title">
          <h2 id="sponsor-contact-title">{text.contactTitle}</h2>
          <p>{text.contactText}</p>
          <Link href="/contact" transitionTypes={["nav-forward"]}>{text.contactButton}</Link>
        </section>
      ),
    },
  ];
  const last = stops.length;

  useGSAP(() => {
    const page = root.current;
    if (!page) return;
    const media = gsap.matchMedia();
    media.add(FLIGHT, () => {
      const parts = gsap.utils.toArray<HTMLElement>("[data-stop]", page);
      const mark = (progress: number) => {
        const at = Math.round(progress * last);
        parts.forEach((part, i) => { part.toggleAttribute("data-on", i === at); });
      };
      const flight = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: page, start: "top top", end: "bottom bottom", scrub: .7, onUpdate: () => mark(flight.progress()) },
        onUpdate: () => mark(flight.progress()),
      });
      parts.forEach((part, i) => {
        if (i > 0) {
          flight.fromTo(part, { scale: .42, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .28, ease: "power2.out" }, i - .5);
          const blades = part.querySelectorAll("[data-blade]");
          if (blades.length) flight.fromTo(blades, { scaleX: 0 }, { scaleX: 1, duration: .16, stagger: .04, ease: "power2.out" }, i - .36);
        }
        if (i < last) flight.to(part, { scale: i ? 2.3 : 1.7, autoAlpha: 0, duration: .24, ease: "power2.in" }, i + .26);
      });
      flight
        .to("[data-planet='near']", { scale: 3.4, xPercent: -46, yPercent: 74, duration: .42, ease: "power2.in" }, .12)
        .to("[data-planet='near']", { autoAlpha: 0, duration: .1 }, .44)
        .fromTo("[data-planet='far']", { scale: .05, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .6, ease: "power3.out" }, last - .6)
        .to({}, { duration: .001 }, last);
      mark(0);
      page.dataset.flying = "";
      return () => { delete page.dataset.flying; parts.forEach((part) => part.removeAttribute("data-on")); };
    }, page);
  }, { scope: root, dependencies: [last] });

  const reach = (event: FocusEvent<HTMLElement>) => {
    const index = Number((event.target as HTMLElement).closest<HTMLElement>("[data-stop]")?.dataset.stop);
    if (!index || !root.current || !matchMedia(FLIGHT).matches) return;
    const run = root.current.offsetHeight - innerHeight;
    if (Math.abs(scrollY / run - index / last) > .5 / last) scrollTo({ top: run * index / last });
  };

  return (
    <div ref={root} className={styles.page} style={{ "--stops": last + 1 } as CSSProperties} onFocus={reach}>
      <div className={styles.stage} data-sponsor-page>
        <StarFlight className={styles.stars} />
        <div className={styles.planet} data-planet="far" aria-hidden="true"><Image src="/sponsors/death_star.png" alt="" width={812} height={811} sizes="90vw" /></div>
        <div className={styles.planet} data-planet="near" aria-hidden="true"><Image src="/sponsors/death_star.png" alt="" width={812} height={811} sizes="(max-width: 900px) 110vw, 70vw" priority /></div>
        <R2D2SpaceLayer />
        <header className={styles.stop} data-stop="0" data-on="">
          <div className={styles.name} data-open="title" data-r2-block>
            <p>Yuvaan {site.year}</p>
            <h1>{text.title}</h1>
            <strong>{text.tagline}</strong>
          </div>
        </header>
        {stops.map(({ id, body }, i) => <div key={id} className={styles.stop} data-stop={i + 1}>{body}</div>)}
      </div>
    </div>
  );
}
