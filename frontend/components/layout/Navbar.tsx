"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { GameSitePreviewBook } from "@/components/ui/GameSitePreviewBook";
import styles from "./Navbar.module.css";

// Preserved Game Site destination for restoring direct navigation later.
const GAME_SITE_URL = "/game-world";
const GAME_SITE_PREVIEW_ENABLED = true;

const navItems = [
  ["Events", "/events"], ["Schedule", "/schedule"],
  ["Merchandise", "/merchandise"], ["Sponsors", "/sponsors"],
  ["Team", "/team"], ["Gallery", "/gallery"], ["Contact", "/contact"], ["About", "/about"],
] as const;

export function Navbar() {
  const pathname = usePathname();
  const activeHref = navItems.find(([, href]) =>
    pathname === href || pathname.startsWith(`${href}/`)
  )?.[1];
  const theme = activeHref?.slice(1) ?? "home";
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const menuOpen = openPath === pathname;
  const close = () => setOpenPath(null);
  const handleGameSiteClick = (event: MouseEvent<HTMLAnchorElement>) => {
    close();
    if (
      GAME_SITE_PREVIEW_ENABLED &&
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      setPreviewOpen(true);
    }
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPath(null);
        toggle.current?.focus();
      }
    };
    const onOutside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpenPath(null);
    };
    const desktop = matchMedia("(min-width: 1100px)");
    const onResize = () => { if (desktop.matches) setOpenPath(null); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside, { passive: true });
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  const links = navItems.map(([label, href]) => (
    <Link key={href} href={href} onClick={close}
      aria-current={activeHref === href ? "page" : undefined}>
      {label}<span className={styles.linkArrow} aria-hidden="true">↗</span>
    </Link>
  ));
  const gameEntryContent = (
    <>
      <span className={styles.pulseIndicator} aria-hidden="true">
        <span className={styles.pulse} />
        <span className={styles.dot} />
      </span>
      <span>✦ Game Site Entry →</span>
    </>
  );

  return (
    <header ref={header} className={styles.header} data-theme={theme}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) close();
      }}>
      <div className={styles.bar}>
        <Link href="/" onClick={close} className={styles.brand} aria-current={pathname === "/" ? "page" : undefined} aria-label="YUVAAN 2027 — IIIT Guwahati home">
          <span className={styles.homeLogo}>
            <Image src="/brand/yuvaan-logo.jpg" alt="" width={52} height={52} sizes="52px" />
          </span>
          <span><span className={styles.wordmark}>YUVAAN <small>2027</small></span>
            <span className={styles.institute}>IIIT GUWAHATI</span></span>
        </Link>
        <nav className={styles.desktopLinks} aria-label="Main navigation">{links}</nav>
        <a href={GAME_SITE_URL} className={`${styles.gameButton} ${styles.desktopAction}`} onClick={handleGameSiteClick}>
          {gameEntryContent}
        </a>
        <button ref={toggle} className={styles.toggle} aria-controls="mobile-navigation"
          aria-expanded={menuOpen} aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setOpenPath(menuOpen ? null : pathname)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d={menuOpen ? "M6 6l12 12M6 18 18 6" : "M5 7h14M5 12h14M5 17h14"} />
          </svg>
        </button>
      </div>
      <div id="mobile-navigation" className={styles.drawer} hidden={!menuOpen}>
        <nav aria-label="Mobile navigation">{links}</nav>
        <a href={GAME_SITE_URL} className={styles.gameButton} onClick={handleGameSiteClick}>{gameEntryContent}</a>
        <p className={styles.caption}>20–21 MARCH 2027 · IIIT GUWAHATI</p>
      </div>
      <GameSitePreviewBook
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        destinationUrl={GAME_SITE_URL}
      />
    </header>
  );
}
