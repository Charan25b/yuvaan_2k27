"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import styles from "./loader.module.css";

const SHORTEST = 2900;
const EXIT = 900;

export function StudioLoader({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [played, setPlayed] = useState(false);
  const leaving = played && ready;

  useEffect(() => {
    const timer = setTimeout(() => setPlayed(true), SHORTEST);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(onDone, EXIT);
    return () => clearTimeout(timer);
  }, [leaving, onDone]);

  return (
    <div className={styles.loader} data-leaving={leaving || undefined} role="status">
      <div className={styles.deck}>
        <div className={styles.record}>
          <div className={styles.disc}>
            <Image src="/brand/yuvaan-logo.jpg" alt="" width={240} height={240} sizes="220px" priority />
          </div>
          <i className={styles.shine} />
        </div>
        <svg className={styles.arm} viewBox="0 0 120 420" aria-hidden="true">
          <circle cx="60" cy="52" r="46" fill="#2a2620" stroke="#c7a56a" strokeWidth="3" />
          <circle cx="60" cy="52" r="20" fill="#c7a56a" />
          <path d="M60 52V318L42 372" fill="none" stroke="#e8dcc3" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M50 352L26 398L42 408L66 362Z" fill="#181510" stroke="#c7a56a" strokeWidth="3" />
        </svg>
      </div>
      <p>Setting up the studio</p>
    </div>
  );
}
