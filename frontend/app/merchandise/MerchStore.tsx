"use client";

import { startTransition, useEffect, useRef, useState, ViewTransition, type CSSProperties } from "react";
import Image from "next/image";
import { useItems, usePage } from "@/components/content/ContentProvider";
import { MERCH_LIST, type MerchEntry } from "@/lib/data/merchandise";
import { calm, gsap, useGSAP } from "../about/motion";
import { MapDust } from "./MapDust";
import s from "./merch.module.css";

const LETTERS: [string, number][][] = [
  [["M", .04], ["E", .034], ["R", 0], ["C", 0], ["H", .05]],
  [["S", .033], ["T", .05], ["O", .017], ["R", 0], ["E", .034]],
];
const isSet = (value?: string) => Boolean(value) && !/^(tbd|tba)$/i.test(value ?? "");

function Peek() {
  const [zoro, setZoro] = useState(false);
  return (
    <div className={s.peek} data-zoro={zoro || undefined}>
      <button type="button" aria-label="Bring Luffy down and reveal Zoro" disabled={zoro} onClick={() => setZoro(true)}>
        <Image src="/merchandise/luffy.png" alt="" width={750} height={750} sizes="320px" priority />
      </button>
      <button type="button" aria-label="Bring Zoro down and bring Luffy back" disabled={!zoro} onClick={() => setZoro(false)}>
        <Image src="/merchandise/zoro.png" alt="" width={750} height={750} sizes="320px" />
      </button>
    </div>
  );
}

function Details({ item, onClose }: { item: MerchEntry; onClose: () => void }) {
  const text = usePage("merchandise");
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    close.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        event.preventDefault();
        close.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      before?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div className={s.veil} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="merch-details-heading" data-open="sheet" className={s.sheet} onClick={(event) => event.stopPropagation()}>
        <div className={s.sheetPicture}><Image src={item.image} alt="" fill sizes="420px" unoptimized /></div>
        <div className={s.sheetText}>
          <h2 id="merch-details-heading">{item.details ? item.title : text.detailTitle}</h2>
          <p className={s.sheetLead}>{item.details ? item.price : text.detailLead}</p>
          <p>{item.details || text.detailText}</p>
          {item.image === "/merchandise/coming-soon.jpg" && <small className={s.credit}>Photo: THOR, CC BY 2.0, tinted and printed</small>}
          <button ref={close} type="button" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

export function MerchStore({ fonts }: { fonts: string }) {
  const text = usePage("merchandise");
  const items = useItems("merchandise", MERCH_LIST);
  const root = useRef<HTMLDivElement>(null);
  const [details, setDetails] = useState<MerchEntry | null>(null);
  const [close] = useState(() => () => startTransition(() => setDetails(null)));

  useGSAP(() => {
    if (calm()) return;
    const cards = gsap.utils.toArray<HTMLElement>("[data-hang]");
    const swings = cards.map((card, index) => {
      gsap.fromTo(card, { rotation: index % 2 ? 9 : -9 }, { rotation: 0, duration: 2.8, delay: .15 + index * .1, ease: "elastic.out(1.1, .28)" });
      return gsap.quickTo(card, "rotation", { duration: 1.6, ease: "elastic.out(1, .3)" });
    });
    const strip = root.current?.querySelector<HTMLElement>("[data-strip]");
    let last = strip?.scrollLeft ?? 0;
    let settle = 0;
    const push = () => {
      if (!strip) return;
      const lean = gsap.utils.clamp(-7, 7, (strip.scrollLeft - last) * .35);
      last = strip.scrollLeft;
      swings.forEach((swing) => swing(lean));
      clearTimeout(settle);
      settle = window.setTimeout(() => swings.forEach((swing) => swing(0)), 90);
    };
    const nudge = (event: PointerEvent) => {
      const index = cards.findIndex((card) => card.contains(event.target as Node));
      if (event.pointerType !== "mouse" || index < 0 || cards[index].contains(event.relatedTarget as Node | null)) return;
      const box = cards[index].getBoundingClientRect();
      swings[index](event.clientX < box.left + box.width / 2 ? -3.5 : 3.5);
      gsap.delayedCall(.16, () => swings[index](0));
    };
    strip?.addEventListener("scroll", push, { passive: true });
    strip?.addEventListener("pointerover", nudge);
    return () => {
      clearTimeout(settle);
      strip?.removeEventListener("scroll", push);
      strip?.removeEventListener("pointerover", nudge);
    };
  }, { scope: root, dependencies: [items.length] });

  return (
    <div ref={root} className={`${fonts} ${s.page}`}>
      <div className={s.map} data-open="art" aria-hidden="true"><Image src="/onepiece-bg.webp" alt="" fill priority sizes="(orientation: portrait) 180vh, 100vw" /></div>
      <MapDust />

      <header className={s.top}>
        <div data-open="title">
          <p>{text.eyebrow}</p>
          <h1 aria-label="Official Merch Store">
            <span className={s.official} aria-hidden="true">Official</span>{" "}
            {LETTERS.map((word, line) => (
              <span key={line} className={s.word} aria-hidden="true">
                {word.map(([letter, stroke]) => <b key={letter} style={{ "--stroke": `${stroke}em` } as CSSProperties}>{letter}</b>)}
              </span>
            ))}
          </h1>
        </div>
        <Peek />
      </header>

      <section className={s.strip} data-strip aria-label="Merchandise" tabIndex={0}>
        <div className={s.line}>
          {items.map((item) => (
            <article key={item.id} data-hang="">
              <button type="button" className={s.frame} onClick={() => setDetails(item)} aria-label={`View details, ${item.title}`}>
                <span className={s.picture}><Image src={item.image} alt="" fill sizes="(max-width: 760px) 76vw, 30vw" unoptimized /></span>
              </button>
              {item.tag && <span className={s.tag}>{item.tag}</span>}
              <div className={s.label}>
                <h2>{item.title}</h2>
                {isSet(item.price) && <strong>{item.price}</strong>}
                <button type="button" onClick={() => setDetails(item)}>View details</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {details && (
        <ViewTransition default="none" exit="sheet">
          <Details item={details} onClose={close} />
        </ViewTransition>
      )}
    </div>
  );
}
