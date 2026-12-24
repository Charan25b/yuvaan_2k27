import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { GameWorldPreviewTrigger } from "./GameWorldPreviewTrigger";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Game Site — Coming Soon | Yuvaan 2027",
  description:
    "The Yuvaan 2027 Interactive Game Platform is coming soon. Register, play mini-games, take on QR challenges and compete for rewards.",
};

const HIGHLIGHTS = [
  {
    number: "01",
    title: "Mini-Games & QR Challenges",
    description:
      "Play quick browser mini-games and unlock campus QR challenges to earn points.",
  },
  {
    number: "02",
    title: "Individual & Team Leaderboards",
    description:
      "Track personal rankings and contribute points to your assigned team.",
  },
  {
    number: "03",
    title: "Game Store Rewards",
    description:
      "Redeem earned points for sponsor coupons, merchandise and exclusive rewards.",
  },
] as const;

export default function GameWorldPage() {
  return (
    <div className={styles.page}>
      <div className={styles.halftone} aria-hidden="true" />
      <div className={styles.glow} aria-hidden="true" />

      <div className={styles.shell}>
        <article className={styles.card} aria-labelledby="game-world-title">
          <div className={styles.cardHeader}>
            <div className={styles.brand}>
              <span className={styles.logoFrame}>
                <Image
                  src="/brand/yuvaan-logo.jpg"
                  alt=""
                  width={44}
                  height={44}
                  sizes="44px"
                  className={styles.logoImage}
                />
              </span>
              <span className={styles.eyebrow}>
                Yuvaan 2027 · IIIT Guwahati
              </span>
            </div>

            <span className={styles.statusPill}>
              <span className={styles.statusDot} aria-hidden="true" />
              Coming Soon
            </span>
          </div>

          <div className={styles.body}>
            <p className={styles.kicker}>Interactive Game Platform</p>
            <h1 id="game-world-title" className={styles.title}>
              The Game Site is{" "}
              <span className={styles.titleAccent}>Coming Soon!</span>
            </h1>
            <p className={styles.lead}>
              We&apos;re working on the platform. You&apos;ll be able to
              register, play games, take on challenges and compete for rewards
              here.
            </p>

            <ul className={styles.highlights} aria-label="Upcoming platform features">
              {HIGHLIGHTS.map((item) => (
                <li key={item.number} className={styles.highlightItem}>
                  <span className={styles.highlightNumber}>{item.number}</span>
                  <h2 className={styles.highlightTitle}>{item.title}</h2>
                  <p className={styles.highlightText}>{item.description}</p>
                </li>
              ))}
            </ul>

            <GameWorldPreviewTrigger />

            <div className={styles.divider} />

            <div className={styles.actions}>
              <Link href="/" className={styles.primaryAction}>
                <span aria-hidden="true">&larr;</span>
                <span>Back to Home</span>
              </Link>
              <Link href="/events" className={styles.secondaryAction}>
                <span>Explore Events</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link href="/contact" className={styles.textAction}>
                <span>Sponsorship Inquiries</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>

          <div className={styles.cardFooter}>
            <span>Yuvaan 2027 — Pre-Event Gaming Competition</span>
            <span>Launch details to be announced</span>
          </div>
        </article>
      </div>
    </div>
  );
}
