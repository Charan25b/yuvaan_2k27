"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import type { GalleryPhoto, GalleryRegion } from "@/lib/data/galleryPhotos";
import { calm, gsap, useGSAP } from "../about/motion";
import styles from "./gallery.module.css";

export type Entry = { photo: GalleryPhoto; region: GalleryRegion; place: number };
type Props = { entries: Entry[]; index: number | null; close: () => void; next: () => void; previous: () => void };

const thumbOf = (index: number) => document.querySelector<HTMLElement>(`[data-photo="${index}"]`);

export function Inspect({ entries, index, close, next, previous }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const last = useRef<{ index: number; copy: HTMLElement | null } | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [shown, setShown] = useState(index ?? 0);
  if (index !== null && index !== shown) setShown(index);
  const { photo, region, place } = entries[shown];

  useGSAP((_context, contextSafe) => {
    const box = dialog.current;
    const frame = plate.current;
    if (!box || !frame) return;
    const still = calm();

    if (index === null) {
      if (!box.open) return;
      const finish = () => {
        box.close();
        gsap.set([box, frame, "[data-detail]"], { clearProps: "all" });
        last.current = null;
        thumbOf(shown)?.focus({ preventScroll: true });
      };
      const thumb = thumbOf(shown);
      thumb?.scrollIntoView({ block: "nearest", behavior: "instant" });
      if (still) return finish();
      const from = frame.getBoundingClientRect();
      const to = thumb?.getBoundingClientRect();
      const tl = gsap.timeline({ onComplete: contextSafe?.(finish) ?? finish });
      tl.to("[data-detail]", { autoAlpha: 0, duration: 0.18, ease: "none" }, 0);
      if (to) tl.to(frame, { x: to.left + to.width / 2 - from.left - from.width / 2, y: to.top + to.height / 2 - from.top - from.height / 2, scale: to.width / from.width, duration: 0.5, ease: "power3.inOut" }, 0);
      tl.to(box, { autoAlpha: 0, duration: 0.3, ease: "none" }, 0.28);
      return;
    }

    const opening = !box.open;
    if (opening) box.showModal();
    const thumb = thumbOf(index);
    const preview = thumb?.querySelector("img")?.currentSrc;
    frame.style.backgroundImage = preview ? `url("${preview}")` : "";
    const before = last.current;
    const copy = frame.cloneNode(true) as HTMLElement;
    copy.setAttribute("aria-hidden", "true");
    last.current = { index, copy };
    if (still) return;

    if (opening) {
      const to = frame.getBoundingClientRect();
      const from = thumb?.getBoundingClientRect();
      gsap.set(box, { clearProps: "opacity,visibility" });
      const tl = gsap.timeline();
      tl.fromTo(box, { "--shade": 0 }, { "--shade": 1, duration: 0.5, ease: "power2.out" }, 0);
      if (from) tl.from(frame, { x: from.left + from.width / 2 - to.left - to.width / 2, y: from.top + from.height / 2 - to.top - to.height / 2, scale: from.width / to.width, duration: 0.75, ease: "expo.out", clearProps: "transform" }, 0);
      tl.from("[data-detail]", { autoAlpha: 0, y: 14, duration: 0.55, stagger: 0.06, clearProps: "opacity,visibility,transform" }, 0.3);
      tl.from("[data-line]", { scaleX: 0, duration: 0.9, clearProps: "transform" }, 0.3);
      return;
    }

    if (!before || before.index === index) return;
    const back = index === before.index - 1 || (before.index === 0 && index === entries.length - 1 && entries.length > 2);
    const way = back ? -1 : 1;
    if (before.copy) {
      const old = before.copy;
      old.classList.add(styles.leaving);
      frame.parentElement?.append(old);
      gsap.to(old, { x: -70 * way, autoAlpha: 0, duration: 0.35, ease: "power2.in", onComplete: () => old.remove(), onInterrupt: () => old.remove() });
    }
    gsap.fromTo(frame, { x: 90 * way, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.6, delay: 0.12, clearProps: "transform,opacity,visibility" });
    gsap.from("[data-words] > *", { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.05, delay: 0.18, clearProps: "transform,opacity,visibility" });
  }, { scope: dialog, dependencies: [index, shown], revertOnUpdate: true });

  return (
    <dialog
      ref={dialog}
      className={styles.inspect}
      aria-label={photo.caption}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget || (event.target as HTMLElement).dataset.backdrop !== undefined) close(); }}
      onTouchStart={(event) => { touch.current = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null; }}
      onTouchEnd={(event) => {
        if (!touch.current) return;
        const x = event.changedTouches[0].clientX - touch.current.x;
        const y = event.changedTouches[0].clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.4) (x < 0 ? next : previous)();
        else if (y > 90 && y > Math.abs(x) * 1.6) close();
      }}
    >
      <div className={styles.stage} data-backdrop="">
        <div key={shown} ref={plate} className={styles.plate} style={{ "--r": photo.width / photo.height } as React.CSSProperties}>
          <Image src={photo.src} alt={photo.caption} fill sizes="(max-width: 800px) 100vw, 88vw" loading="eager" />
        </div>
      </div>
      <div className={styles.details} data-detail="">
        <span className={styles.line} data-line="" aria-hidden="true" />
        <button type="button" className={styles.step} onClick={previous} aria-label="Previous photo">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3 6 12l9 9M10 12h12" /></svg>
        </button>
        <div className={styles.words} data-words="" aria-live="polite" key={shown}>
          <p className={styles.caption}>{photo.caption}</p>
          <p className={styles.origin}>{region.name}, {region.when}<span>{place + 1} of {region.photos.length}</span></p>
        </div>
        <button type="button" className={styles.step} onClick={next} aria-label="Next photo">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 3 9 9-9 9M14 12H2" /></svg>
        </button>
      </div>
      <button type="button" className={styles.shut} onClick={close} data-detail="">Close</button>
    </dialog>
  );
}
