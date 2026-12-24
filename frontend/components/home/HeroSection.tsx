"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useMotion } from "@/components/effects/useMotion";
import { useItems, usePage } from "@/components/content/ContentProvider";
import { HERO_IMAGES, type HeroImage } from "@/lib/data/heroImages";
import styles from "./HeroSection.module.css";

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
      const exitDistance = pinnedDistance || stageHeight * 0.35;
      const progress = Math.max(0, Math.min(1, (window.scrollY - top) / exitDistance));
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
  const text = usePage("home");
  const site = usePage("site");
  const edited = useItems("hero", HERO_IMAGES);
  const images = edited.length ? edited : HERO_IMAGES;
  const third = Math.ceil(images.length / 3);
  const [firstColumn, secondColumn, thirdColumn] = [0, 1, 2].map((column) => {
    const part = images.slice(column * third, (column + 1) * third);
    return part.length ? part : images;
  });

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
        <p className={styles.edition}>{site.dates} <span>★</span> {site.campus}</p>
        <h1 id="hero-title" className={styles.title} aria-label={`${[text.line1, text.line2, text.name, text.line3].filter(Boolean).join(" ")}!`}>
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
                {text.line1}
              </text>
              <text x="603" y="168" fontSize="95" textLength="123" lengthAdjust="spacingAndGlyphs">
                {text.line2}
              </text>
              <text x="478" y="350" fontSize="220" textLength="690" lengthAdjust="spacingAndGlyphs"
                className={styles.brand}>
                {text.name}
              </text>
              <text x="500" y="455" fontSize="112" textLength="304" lengthAdjust="spacingAndGlyphs">
                {text.line3}<tspan fill="#ff6558">!</tspan>
              </text>
            </g>
          </svg>
        </h1>
        <svg className={styles.burst} viewBox="0 0 360 210" role="img"
          aria-label={`${text.burst1}, ${text.burst2}`}>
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
            <text x="180" y="91" fontSize="48" fill="#fff5df">{text.burst1}</text>
            <text x="180" y="146" fontSize="62" fill="#ff4935">{text.burst2}</text>
          </g>
        </svg>
      </div>
    </div>
  );
}
