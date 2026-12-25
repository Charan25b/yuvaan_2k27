"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { calm, gsap, useGSAP } from "@/app/about/motion";
import { readWebGLSupport, serverWebGL, subscribeWebGL } from "@/app/about/webgl";
import { useMotion } from "@/components/effects/useMotion";
import { REVEAL_AT } from "@/lib/reveal";
import styles from "./doomsday.module.css";

const Dial3D = dynamic(() => import("./Dial3D"), { ssr: false });

const UNITS = [["Days", 86_400], ["Hours", 3_600], ["Minutes", 60], ["Seconds", 1]] as const;
const NUMERALS = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

const read = (left: number) => UNITS.map(([, size], i) => String(Math.floor((i ? left % UNITS[i - 1][1] : left) / size)).padStart(2, "0"));

function Digit({ value }: { value: string }) {
  const cell = useRef<HTMLSpanElement>(null);
  const last = useRef(value);
  useGSAP(() => {
    if (last.current === value || calm()) return;
    last.current = value;
    gsap.fromTo(cell.current, { yPercent: -38, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .42, ease: "power3.out" });
  }, { dependencies: [value] });
  return <span className={styles.digit}><span ref={cell}>{value}</span></span>;
}

function Dial() {
  return (
    <svg className={styles.dial} viewBox="-500 -500 1000 1000" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        <circle r="488" strokeWidth="3" />
        <circle r="470" strokeWidth="1" />
        <circle r="352" strokeWidth="1.5" />
      </g>
      {Array.from({ length: 60 }, (_, i) => (
        <path key={i} d={i % 5 ? "M0-466V-446" : "M-3-466H3L2-430H-2Z"} stroke="currentColor" strokeWidth={i % 5 ? 2 : 1} fill="currentColor" transform={`rotate(${i * 6})`} />
      ))}
      {NUMERALS.map((numeral, i) => (
        <text key={numeral} y="-374" textAnchor="middle" transform={`rotate(${i * 30})`}>{numeral}</text>
      ))}
      <g data-hand=""><path d="M-5 70 0-440 5 70Z" /><circle r="11" /></g>
    </svg>
  );
}

export function Countdown({ fontClass }: { fontClass: string }) {
  const root = useRef<HTMLElement>(null);
  const [left, setLeft] = useState<number | null>(null);
  const over = left === 0;
  const { enabled } = useMotion();
  const webGL = useSyncExternalStore(subscribeWebGL, readWebGLSupport, serverWebGL);
  const [lost, setLost] = useState(false);
  const [solid, setSolid] = useState(false);
  const onReady = useCallback(() => setSolid(true), []);
  const onLost = useCallback(() => setLost(true), []);
  const flat = webGL === false || lost;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const gap = REVEAL_AT - Date.now();
      setLeft(Math.max(0, Math.ceil(gap / 1000)));
      if (gap > 0) timer = setTimeout(tick, gap % 1000 || 1000);
    };
    tick();
    const wake = () => {
      if (document.hidden) return;
      clearTimeout(timer);
      tick();
    };
    document.addEventListener("visibilitychange", wake);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  useEffect(() => {
    if (!over) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const knock = async () => {
      const reply = await fetch("/", { method: "HEAD", cache: "no-store", redirect: "manual" }).catch(() => null);
      if (stopped) return;
      if (reply?.ok) window.location.replace("/");
      else timer = setTimeout(knock, 2000 + Math.random() * 3000);
    };
    timer = setTimeout(knock, 1200 + Math.random() * 1800);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [over]);

  useGSAP(() => {
    if (left === null || !flat) return;
    const angle = -(left % 60) * 6;
    if (calm()) gsap.set("[data-hand]", { rotation: angle, svgOrigin: "0 0" });
    else gsap.to("[data-hand]", { rotation: `${angle}_cw`, svgOrigin: "0 0", duration: .5, ease: "elastic.out(1, .5)" });
  }, { scope: root, dependencies: [left, flat] });

  useGSAP(() => {
    if (calm()) return;
    gsap.timeline()
      .from("[data-dial]", { scale: 1.18, autoAlpha: 0, duration: 2.2 }, 0)
      .from("[data-line]", { y: 34, autoAlpha: 0, duration: 1.1, stagger: .12 }, .35);
  }, { scope: root });

  const digits = left === null ? ["--", "--", "--", "--"] : read(left);

  return (
    <section ref={root} className={`${styles.world} ${fontClass}`}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.dialWrap} data-dial="">
        {flat ? <Dial /> : webGL && <div className={styles.solid} data-ready={solid}><Dial3D still={!enabled} onReady={onReady} onLost={onLost} /></div>}
      </div>
      <div className={styles.scrim} aria-hidden="true" />
      <div className={styles.center}>
        <h1 data-line="">{over ? "The time has come" : "Yuvaan will return"}</h1>
        <div className={styles.clock} data-line="" role="timer" aria-label="Countdown to 14 January 2027">
          {UNITS.map(([unit], i) => (
            <div key={unit} className={styles.unit}>
              <div className={styles.digits}>{digits[i].split("").map((digit, place) => <Digit key={place} value={digit} />)}</div>
              <span className={styles.label}>{unit}</span>
            </div>
          ))}
        </div>
        <p className={styles.date} data-line="">14 January 2027</p>
      </div>
      <Link href="/intro" className={styles.replay} data-line="">Replay the intro</Link>
    </section>
  );
}
