"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useMotion } from "@/components/effects/useMotion";
import styles from "./HeroSection.module.css";

type HeroImage = { src: string; width: number; height: number };

export const HERO_IMAGES: HeroImage[] = [
  { src: "/spiderman.jpg", width: 735, height: 1037 },
  { src: "/horimiya.webp", width: 1080, height: 1538 },
  { src: "/dr doom.jpg", width: 1440, height: 1800 },
  { src: "/beserk.jpg", width: 2574, height: 3830 },
  { src: "/batman.jpeg", width: 1036, height: 1600 },
  { src: "/jojo.jpg", width: 6633, height: 9686 },
  { src: "/vagabond.jpg", width: 759, height: 1236 },
  { src: "/superman.jpg", width: 900, height: 1324 },
  { src: "/zoro.jpg", width: 704, height: 1158 },
];

function ComicScene({ image, priority = false }: { image: HeroImage; priority?: boolean }) {
  return (
    <Image
      className={styles.scene}
      src={image.src}
      width={image.width}
      height={image.height}
      alt=""
      sizes="(max-width: 680px) 48vw, 32vw"
      loading="eager"
      fetchPriority={priority ? "high" : "auto"}
    />
  );
}

function ComicRail({
  images,
  reverse = false,
  firstRail = false,
}: {
  images: HeroImage[];
  reverse?: boolean;
  firstRail?: boolean;
}) {
  return (
    <div className={`${styles.rail}${reverse ? ` ${styles.reverse}` : ""}`}>
      <div className={styles.track}>
        {Array.from({ length: 5 }, (_, copy) => (
          <div className={styles.sequence} key={copy}>
            {images.map((image, index) => (
              <ComicScene
                key={`${copy}-${index}`}
                image={image}
                priority={firstRail && copy === 0 && index === 0}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function HeroSection() {
  const hero = useRef<HTMLElement>(null);
  const { enabled } = useMotion();

  useEffect(() => {
    const element = hero.current;
    const stage = element?.firstElementChild;
    if (!element || !stage || !enabled) return;

    let frame = 0;
    let visible = true;
    let pinnedDistance = element.clientHeight - stage.clientHeight;
    let stageHeight = stage.clientHeight;
    let exited = false;
    const headerHeight = () => document.querySelector("header")?.offsetHeight || 0;
    let top = Math.max(0, element.getBoundingClientRect().top + window.scrollY - headerHeight());
    let reveal = 0;
    let lastTime = 0;
    const update = (time: number) => {
      frame = 0;
      // On mobile the stage scrolls normally. Pop before the bubble leaves the viewport.
      const exitDistance = pinnedDistance || stageHeight * 0.35;
      const progress = Math.max(0, Math.min(1, (window.scrollY - top) / exitDistance));
      // Ignore bounce near the boundary.
      if (!exited && progress >= 1) {
        exited = true;
        element.dataset.intro = "standard";
        element.dataset.exited = "true";
      } else if (exited && progress < 0.88) {
        exited = false;
        delete element.dataset.exited;
      }
      if (!pinnedDistance) return;
      const target = progress * progress * (3 - 2 * progress);
      // Ease wheel steps and touch flings equally across display refresh rates.
      const elapsed = lastTime ? Math.min(time - lastTime, 48) : 16;
      reveal += (target - reveal) * (1 - Math.exp(-elapsed / 70));
      if (Math.abs(target - reveal) < 0.001) {
        reveal = target;
        lastTime = 0;
      } else {
        lastTime = time;
        frame = requestAnimationFrame(update);
      }
      element.style.setProperty("--reveal", String(reveal));
    };
    const schedule = () => {
      if (visible && !document.hidden && !frame) frame = requestAnimationFrame(update);
    };
    const activity = () => {
      element.dataset.running = String(visible && !document.hidden);
      if (!visible || document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
      } else {
        schedule();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      activity();
    });
    const resize = new ResizeObserver(() => {
      stageHeight = stage.clientHeight;
      pinnedDistance = element.clientHeight - stageHeight;
      if (!pinnedDistance) {
        reveal = 0;
        lastTime = 0;
        element.style.removeProperty("--reveal");
      }
      top = Math.max(0, element.getBoundingClientRect().top + window.scrollY - headerHeight());
      schedule();
    });

    observer.observe(element);
    resize.observe(element);
    resize.observe(stage);
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", activity);
    activity();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", activity);
      element.dataset.running = "false";
      delete element.dataset.exited;
      element.style.removeProperty("--reveal");
    };
  }, [enabled]);

  return (
    <section ref={hero} className={styles.hero} aria-labelledby="hero-title" data-intro="words" data-running="true">
      <HeroStage />
    </section>
  );
}

function HeroStage() {
  const firstColumn = HERO_IMAGES.slice(0, 3);
  const secondColumn = HERO_IMAGES.slice(3, 6);
  const thirdColumn = HERO_IMAGES.slice(6, 9);

  return (
    <div className={styles.stage}>
      <div className={styles.artwork} aria-hidden="true">
        <ComicRail images={thirdColumn} reverse />
        <ComicRail images={firstColumn} />
        <ComicRail images={secondColumn} reverse firstRail />
        <ComicRail images={thirdColumn} />
        <ComicRail images={firstColumn} reverse />
      </div>
      <div className={styles.wash} aria-hidden="true" />
      <div className={styles.copy}>
        <p className={styles.edition}>20–21 March 2027 <span>★</span> IIIT Guwahati</p>
        <h1 id="hero-title" className={styles.title} aria-label="Enter the Yuvaan Verse!">
          <svg viewBox="0 0 1000 560" aria-hidden="true" focusable="false">
            <g transform="rotate(-4 500 280)" textAnchor="middle">
              <path
                fill="#f3322b"
                stroke="#090909"
                strokeWidth="15"
                strokeLinejoin="round"
                d="M 94 185
                   C 68 113 164 71 249 104
                   C 270 38 383 19 440 67
                   C 488 9 603 13 640 74
                   C 712 30 808 60 815 123
                   C 902 92 974 162 931 220
                   C 1008 253 983 354 907 364
                   C 945 443 836 486 765 450
                   C 741 517 635 534 583 490
                   C 537 552 410 540 374 480
                   C 298 534 200 493 196 433
                   C 110 465 34 400 76 342
                   C 0 315 8 208 94 185 Z"
              />
              <text x="422" y="168" fontSize="95" textLength="205" lengthAdjust="spacingAndGlyphs">
                ENTER
              </text>
              <text x="603" y="168" fontSize="95" textLength="123" lengthAdjust="spacingAndGlyphs">
                THE
              </text>
              <text x="478" y="350" fontSize="220" textLength="690" lengthAdjust="spacingAndGlyphs"
                className={styles.brand}>
                YUVAAN
              </text>
              <text x="500" y="455" fontSize="112" textLength="304" lengthAdjust="spacingAndGlyphs">
                VERSE<tspan fill="#ff6558">!</tspan>
              </text>
            </g>
          </svg>
        </h1>
        <svg className={styles.burst} viewBox="0 0 360 210" role="img"
          aria-label="2 days, one fest!">
          <defs>
            <pattern id="burst-dots" width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1.3" fill="#e87519" />
            </pattern>
            <path id="burst-outline" d="M12 90 67 78 34 33 106 52 98 16 149 38 174 5 194 34 253 9 243 44 321 24 286 65 348 63 304 99 355 131 294 134 319 177 250 158 256 194 208 171 181 203 159 172 94 198 109 161 39 180 72 138 6 136 56 111Z" />
          </defs>
          <g stroke="#090909" strokeWidth="5" strokeLinejoin="round">
            <use href="#burst-outline" x="3" y="5" fill="#f3322b" />
            <use href="#burst-outline" fill="#ffd43b" />
          </g>
          <use href="#burst-outline" fill="url(#burst-dots)" opacity=".5" />
          <g textAnchor="middle" stroke="#142039" strokeWidth="6" paintOrder="stroke">
            <text x="180" y="91" fontSize="48" fill="#fff5df">2 DAYS</text>
            <text x="180" y="146" fontSize="62" fill="#ff4935">ONE FEST!</text>
          </g>
        </svg>
      </div>
    </div>
  );
}
