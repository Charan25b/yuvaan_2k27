"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { useItems, usePage } from "@/components/content/ContentProvider";
import { CONTACT_LIST } from "@/lib/data/contact";
import { gsap, usePointerDrift } from "../about/motion";
import { InquiryForm } from "./InquiryForm";
import s from "./contact.module.css";

export function ContactExperience({ font }: { font: string }) {
  const text = usePage("contact");
  const channels = useItems("contacts", CONTACT_LIST);
  const root = useRef<HTMLDivElement>(null);
  const title = text.title.trim();
  const stacked = Math.max(Math.ceil(title.length / 2), ...title.split(/\s+/).map((word) => word.length));

  usePointerDrift(root, (x, y) => {
    root.current?.style.setProperty("--px", x.toFixed(4));
    root.current?.style.setProperty("--py", y.toFixed(4));
  });

  useEffect(() => {
    const media = gsap.matchMedia(root);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to("[data-sink]", {
        y: () => window.innerHeight * .62, ease: "none",
        scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      });
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={root} className={`${font} ${s.page}`}>
      <section className={s.hero} data-hero style={{ "--wide": title.length, "--stacked": stacked } as CSSProperties}>
        <Image src="/gta-vi-bg.webp" alt="" fill priority sizes="(orientation: portrait) 180vh, 100vw" className={s.art} data-open="art" />
        <div className={s.sky} data-sink><h1>{title}</h1></div>
        <Image src="/gta-vi-front.webp" alt="" fill priority sizes="(orientation: portrait) 180vh, 100vw" className={s.art} data-open="art" />
        <div className={s.heroFoot} data-open="title" style={{ "--open": "700ms" } as CSSProperties}>
          <p>{text.badge}</p>
          <a href="#message">Send a message</a>
        </div>
      </section>

      <div className={s.desk}>
        <section className={s.people} aria-label="Email and phone">
          {channels.map((item) => (
            <article key={item.id} data-rise="">
              <i className={`bg-gradient-to-r ${item.badgeColor}`} />
              <h2>{item.title}</h2>
              <p className={s.role}>{item.role}</p>
              <ul>
                {item.emails.map((email) => <li key={email}><a href={`mailto:${email}`}>{email}</a></li>)}
              </ul>
              {item.phones.length > 0 && (
                <ul className={s.phones}>
                  {item.phones.map((phone) => <li key={phone}><a href={`tel:${phone.replace(/\s+/g, "")}`}>{phone}</a></li>)}
                </ul>
              )}
              {item.location && <p className={s.where}>{item.location}</p>}
            </article>
          ))}
        </section>
        <section id="message" className={s.message} data-rise="" aria-labelledby="message-title">
          <h2 id="message-title">Send a message</h2>
          <InquiryForm />
        </section>
      </div>

      <section className={s.place}>
        <div className={s.photo} data-drift="5">
          <Image src="/gallery/archive/campus-00.webp" alt="The campus across the pond at sunset" fill sizes="100vw" />
        </div>
        <div className={s.address} data-rise="">
          <h2>{text.campus}</h2>
          <p>{text.address}</p>
          <a href={text.map} target="_blank" rel="noreferrer">Get directions</a>
        </div>
      </section>
    </div>
  );
}
