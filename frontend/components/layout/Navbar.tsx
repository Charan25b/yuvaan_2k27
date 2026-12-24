"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { usePage } from "@/components/content/ContentProvider";
import { hidesSiteChrome } from "@/lib/intro";
import { useMemberName } from "@/lib/member";
import styles from "./Navbar.module.css";

const pages = ["events", "schedule", "merchandise", "sponsors", "team", "gallery", "contact", "about"] as const;

export function Navbar() {
  const pathname = usePathname();
  return hidesSiteChrome(pathname) ? null : <SiteNavbar pathname={pathname} />;
}

function SiteNavbar({ pathname }: { pathname: string }) {
  const site = usePage("site");
  const menu = usePage("menu");
  const navItems = pages.map((page) => [menu[page], `/${page}`] as const);
  const activeHref = navItems.find(([, href]) =>
    pathname === href || pathname.startsWith(`${href}/`)
  )?.[1];
  const theme = activeHref?.slice(1) ?? "home";
  const [openPath, setOpenPath] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const member = useMemberName();
  const menuOpen = openPath === pathname;
  const close = () => setOpenPath(null);
  const order = ["/", ...pages.map((page) => `/${page}`), "/login", "/account", "/game-world"];
  const place = order.indexOf(activeHref ?? pathname);
  const toward = (href: string) => [order.indexOf(href) < place ? "nav-back" : "nav-forward"];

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

  const links = navItems.filter(([label]) => label).map(([label, href]) => (
    <Link key={href} href={href} transitionTypes={toward(href)} onClick={close}
      aria-current={activeHref === href ? "page" : undefined}>
      {label}{activeHref === href && <span className={styles.mark} data-nav-mark="" aria-hidden="true" />}<span className={styles.linkArrow} aria-hidden="true">↗</span>
    </Link>
  ));
  const account = (
    <Link href={member ? "/account" : "/login"} transitionTypes={["nav-forward"]} onClick={close} className={styles.loginButton} aria-label={member ? `Your account, ${member}` : undefined}>
      <span>{member ? member.split(" ")[0] : "Log in"}</span>
    </Link>
  );

  return (
    <header ref={header} className={styles.header} data-theme={theme}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) close();
      }}>
      <div className={styles.bar}>
        <Link href="/" transitionTypes={["nav-back"]} onClick={close} className={styles.brand} aria-current={pathname === "/" ? "page" : undefined} aria-label={`YUVAAN ${site.year} — ${site.campus} home`}>
          <span className={styles.homeLogo}>
            <Image src="/brand/yuvaan-logo.jpg" alt="" width={52} height={52} sizes="52px" />
          </span>
          <span><span className={styles.wordmark}>YUVAAN <small>{site.year}</small></span>
            <span className={styles.institute}>{site.campus.toUpperCase()}</span></span>
        </Link>
        <nav className={styles.desktopLinks} aria-label="Main navigation">{links}</nav>
        <div className={styles.actions}>
          {account}
          <Link href="/game-world" transitionTypes={["nav-forward"]} className={`${styles.gameButton} ${styles.desktopAction}`} onClick={close}>
            {site.gameLabel}
          </Link>
        </div>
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
        <Link href="/game-world" transitionTypes={["nav-forward"]} className={styles.gameButton} onClick={close}>{site.gameLabel}</Link>
        <p className={styles.caption}>{site.dates.toUpperCase()} · {site.campus.toUpperCase()}</p>
      </div>
    </header>
  );
}
