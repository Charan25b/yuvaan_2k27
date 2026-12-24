"use client";

import { useRef, type ReactNode } from "react";
import { calm, gsap, useGSAP } from "@/app/about/motion";
import styles from "./Account.module.css";

export function AccountShell({ title, children }: { title: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (calm()) return;
    gsap.from("[data-card]", { y: 46, rotation: -2.5, opacity: 0, duration: 0.7, ease: "back.out(1.7)", clearProps: "all" });
    gsap.from("[data-title]", { scale: 1.5, opacity: 0, duration: 0.45, delay: 0.2, ease: "back.out(2.2)", clearProps: "all" });
  }, { scope: root });

  return (
    <div className={styles.page} ref={root}>
      <div className={styles.card} data-card="">
        <h1 className={styles.title} data-title="">{title}</h1>
        {children}
      </div>
    </div>
  );
}
