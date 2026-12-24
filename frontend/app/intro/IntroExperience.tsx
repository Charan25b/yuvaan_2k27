"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { readWebGLSupport } from "@/app/about/webgl";
import { useItems, usePage } from "@/components/content/ContentProvider";
import { HERO_IMAGES } from "@/lib/data/heroImages";
import { markIntroSeen } from "@/lib/intro";
import type { ComicBookExperience } from "./book/ComicBookExperience.js";
import type { createSound } from "./book/sound.js";
import { preloadHome } from "./preloadHome";
import styles from "./intro.module.css";

type Sound = ReturnType<typeof createSound>;

const SOUND_KEY = "yuvaan_intro_sound";
const LOAD_STEPS = 10;
const OBJECTS = [["lamp", "Desk lamp"], ["monitor", "Monitor"], ["mug", "Coffee mug"]] as const;
const STORY = [
  "The Origin. The night before Yuvaan, a student in a hostel at Bongora finds a comic glowing on the desk. It cracks open.",
  "The Arena. Lights, a full crowd and an open mic. Singers, dancers and rappers take the stage.",
  "The Wild Cards. A runway, a playground game where nobody dares move, and a talent nobody saw coming.",
  "Your Turn. The rift is open and the crowd is already walking in. The last panel is left for you.",
];

function rememberSound(on: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {}
}

export function IntroExperience({ fontClass }: { fontClass: string }) {
  const router = useRouter();
  const site = usePage("site");
  const edited = useItems("hero", HERO_IMAGES);
  const heroImages = useRef(edited.length ? edited : HERO_IMAGES);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  const book = useRef<ComicBookExperience | null>(null);
  const sound = useRef<Sound | null>(null);
  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);
  const [chapter, setChapter] = useState("PROLOGUE");
  const [started, setStarted] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    const host = stage.current;
    if (!host) return;
    const root = document.documentElement;
    const textures: { dispose: () => void }[] = [];
    let cancelled = false;
    let preloaded = false;
    let wantsSound = false;
    let steps = 0;

    const canvas = document.createElement("canvas");
    canvas.className = styles.canvas;
    canvas.setAttribute("aria-hidden", "true");
    host.append(canvas);
    root.classList.add(styles.root, styles.loading);
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const step = () => {
      if (!cancelled) setLoaded(++steps);
    };
    const leave = () => {
      if (cancelled) return;
      markIntroSeen();
      router.replace("/");
    };
    const resumeSound = (event: Event) => {
      if ((event.target as Element).closest?.("#intro-sound")) return;
      try {
        if (localStorage.getItem(SOUND_KEY) !== "on") return;
      } catch {
        return;
      }
      wantsSound = true;
      sound.current?.setEnabled(true);
      setSoundOn(true);
    };

    const start = async () => {
      if (!readWebGLSupport()) return leave();
      const startTimeMs = performance.now();
      const [{ ComicBookExperience: Book }, { loadComicTextures, preloadImage }, { PAGE_MANIFEST, ROOM_IMAGES }, { createSound: makeSound }] = await Promise.all([
        import("./book/ComicBookExperience.js"),
        import("./book/textureLoader.js"),
        import("./book/config.js"),
        import("./book/sound.js"),
      ]);
      if (cancelled) return;
      step();
      const [pages] = await Promise.all([
        loadComicTextures(PAGE_MANIFEST, { onStep: step, isCancelled: () => cancelled }),
        ...ROOM_IMAGES.map((src) => preloadImage(src).then(step)),
      ]);
      if (cancelled || !pages) return;
      textures.push(...Object.values(pages) as { dispose: () => void }[]);
      await new Promise((resolve) => setTimeout(resolve, 30));
      if (cancelled) return;

      sound.current = makeSound();
      if (wantsSound) sound.current.setEnabled(true);
      book.current = new Book({
        canvas,
        scrollTrack: track.current,
        ctaOverlay: cta.current,
        textures: pages,
        startTimeMs,
        onProgress: (progress: number, label: string) => {
          setChapter(label);
          setStarted(progress > 0.05);
          sound.current?.setReading(progress > 0.34 && progress < 0.77);
          if (progress > 0.02 && !preloaded) {
            preloaded = true;
            preloadHome(heroImages.current);
          }
        },
        onReachEnd: (end: boolean) => {
          setAtEnd(end);
          if (end) sound.current?.play("rift");
        },
        onEvent: (name: string) => {
          if (name === "headphones") document.getElementById("intro-sound")?.click();
          else sound.current?.play(name);
        },
        onFail: leave,
        onFirstFrame: () => {
          if (cancelled) return;
          step();
          setReady(true);
          root.classList.remove(styles.loading);
        },
      });
      book.current.markAllTexturesReady(Math.round(performance.now() - startTimeMs));
    };

    window.addEventListener("pointerdown", resumeSound, { once: true });
    window.addEventListener("keydown", resumeSound, { once: true });
    start().catch((error) => {
      console.error("Intro failed to start", error);
      leave();
    });

    return () => {
      cancelled = true;
      window.removeEventListener("pointerdown", resumeSound);
      window.removeEventListener("keydown", resumeSound);
      book.current?.dispose();
      book.current = null;
      sound.current?.dispose();
      sound.current = null;
      textures.forEach((texture) => texture.dispose());
      canvas.remove();
      root.classList.remove(styles.root, styles.loading);
    };
  }, [router]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    rememberSound(next);
    sound.current?.setEnabled(next);
  };
  const enter = () => {
    markIntroSeen();
    sound.current?.play("enter");
  };
  const percent = Math.min(100, Math.round((loaded / LOAD_STEPS) * 100));

  return (
    <div className={`${styles.page} ${fontClass}`}>
      <h1 className="sr-only">YUVAAN {site.year}</h1>
      <div className="sr-only">{STORY.map((line) => <p key={line}>{line}</p>)}</div>
      <div ref={stage} />
      <div ref={track} className={styles.track} />

      <div className={styles.loader} data-ready={ready} aria-hidden={ready}>
        <div className={styles.loaderBurst} aria-hidden="true" />
        <div className={styles.loaderBody}>
          <p className={styles.loaderTitle} aria-hidden="true">
            YUVAAN <span>&apos;27</span>
          </p>
          <div className={styles.meter} role="progressbar" aria-label="Loading the intro" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
            <span style={{ transform: `scaleX(${percent / 100})` }} />
          </div>
          <p className={styles.loaderNote}><span>INKING THE PAGES</span><span>{percent}%</span></p>
        </div>
      </div>

      <div className={styles.hud}>
        <div className={styles.topLeft}>
          <div className={styles.issue}>
            <span className={styles.accent}>YUVAAN &apos;27</span>
            <span className={styles.divider}>{"//"}</span>
            <span className={styles.sub}>{"ISSUE #27 // IIITG"}</span>
          </div>
        </div>
        <div className={styles.topRight}>
          <button id="intro-sound" type="button" onClick={toggleSound} aria-pressed={soundOn} aria-label="Sound"
            className={`${styles.button} ${styles.sound}`} hidden={!ready}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />
              <path d={soundOn ? "M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" : "m17 9.5 5 5m0-5-5 5"} />
            </svg>
          </button>
          <Link href="/" replace onClick={markIntroSeen} className={`${styles.button} ${styles.skip}`} aria-label="Skip intro">
            SKIP INTRO »
          </Link>
        </div>
        <div className={styles.objects} role="group" aria-label="Things on the desk" inert={!ready || started}>
          {OBJECTS.map(([key, label]) => (
            <button key={key} type="button" className={styles.button} onClick={() => book.current?.activate(key)}
              onFocus={() => book.current?.setHover(key)} onBlur={() => book.current?.setHover(null)}>
              {label}
            </button>
          ))}
        </div>
        <div className={styles.bottomLeft} hidden={!ready}>
          <div className={styles.chapter}>
            <span className={styles.label}>CHAPTER</span>
            <span className={styles.title}>{chapter}</span>
          </div>
        </div>
        <div className={styles.bottomCenter} hidden={!ready}>
          <div className={`${styles.hint}${started ? ` ${styles.hidden}` : ""}`}>
            <span className={styles.hintText}>SCROLL TO ENTER THE STORY</span>
            <span className={styles.arrow} aria-hidden="true">↓</span>
          </div>
        </div>
        <div ref={cta} className={styles.cta} data-active={atEnd} inert={!atEnd}>
          <Link href="/" replace prefetch onClick={enter} className={`${styles.button} ${styles.enter}`}>
            ENTER THE CHAOS
          </Link>
        </div>
      </div>
    </div>
  );
}
