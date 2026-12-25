"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePage } from "@/components/content/ContentProvider";
import { hidesSiteChrome } from "@/lib/intro";
import styles from "./Footer.module.css";

const pages = ["events", "schedule", "merchandise", "sponsors", "team", "gallery", "contact", "about"] as const;

export function Footer() {
  const pathname = usePathname();
  const site = usePage("site");
  const menu = usePage("menu");
  if (pathname === "/" || hidesSiteChrome(pathname)) return null;
  return (
    <footer className={styles.footer}>
      <Link href="/" transitionTypes={["nav-back"]} className={styles.brand}>
        <Image src="/brand/yuvaan-logo.jpg" alt="" width={52} height={52} sizes="52px" />
        <span><strong>Yuvaan {site.year}</strong><small>{site.tagline}</small></span>
      </Link>
      <nav aria-label="Footer">
        {pages.filter((page) => menu[page]).map((page) => <Link key={page} href={`/${page}`}>{menu[page]}</Link>)}
      </nav>
      <address>{site.campus}<br />{site.address1}, {site.address2}<br />{site.organiser}</address>
    </footer>
  );
}
