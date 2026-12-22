"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import styles from "./GameSitePreviewBook.module.css";

// Temporary Coming Soon intercept; set to false when the live Game Site launches.
const SHOW_COMING_SOON_NOTICE = true;

interface GameSitePreviewBookProps {
  open: boolean;
  onClose: () => void;
  destinationUrl: string;
}

type IconName =
  | "user"
  | "users"
  | "gamepad"
  | "qr"
  | "trophy"
  | "gift"
  | "award"
  | "chart"
  | "megaphone"
  | "tag"
  | "store"
  | "ticket"
  | "target"
  | "sparkles"
  | "arrow"
  | "close";

function LucideIcon({ name, size = 17 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "user" && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </>
      )}
      {name === "users" && (
        <>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </>
      )}
      {name === "gamepad" && (
        <>
          <rect x="2" y="6" width="20" height="12" rx="3" />
          <path d="M6 12h4M8 10v4" />
          <circle cx="15.5" cy="11" r="0.8" fill="currentColor" />
          <circle cx="17.8" cy="13" r="0.8" fill="currentColor" />
        </>
      )}
      {name === "qr" && (
        <>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <path d="M14 14h3v3h-3zM20 14v3M14 20h6M20 20v1" />
        </>
      )}
      {name === "trophy" && (
        <>
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </>
      )}
      {name === "gift" && (
        <>
          <rect x="3" y="8" width="18" height="4" rx="1" />
          <path d="M12 8v13" />
          <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
          <path d="M7.5 8a2.5 2.5 0 0 1 0-5C9.5 3 12 8 12 8s2.5-5 4.5-5a2.5 2.5 0 0 1 0 5" />
        </>
      )}
      {name === "award" && (
        <>
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </>
      )}
      {name === "chart" && (
        <>
          <path d="M3 3v18h18" />
          <path d="M7 16v-5M12 16V8M17 16v-3" />
        </>
      )}
      {name === "megaphone" && (
        <>
          <path d="m3 11 18-5v12L3 14v-3Z" />
          <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
        </>
      )}
      {name === "tag" && (
        <>
          <path d="M12 2H2v10l9.29 9.29a1 1 0 0 0 1.41 0l8.59-8.59a1 1 0 0 0 0-1.41L12 2Z" />
          <circle cx="7" cy="7" r="1" fill="currentColor" />
        </>
      )}
      {name === "store" && (
        <>
          <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
          <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
          <path d="M2 7h20" />
        </>
      )}
      {name === "ticket" && (
        <>
          <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
          <path d="M13 5v2M13 17v2M13 11v2" />
        </>
      )}
      {name === "target" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </>
      )}
      {name === "sparkles" && (
        <>
          <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" />
        </>
      )}
      {name === "arrow" && (
        <>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </>
      )}
      {name === "close" && (
        <>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </>
      )}
    </svg>
  );
}

interface FeatureRowProps {
  number: string;
  title: string;
  icon: IconName;
  children: ReactNode;
}

function FeatureRow({ number, title, icon, children }: FeatureRowProps) {
  return (
    <li className={styles.featureItem}>
      <span className={styles.iconBox}>
        <LucideIcon name={icon} />
      </span>
      <div>
        <h4 className={styles.featureHeading}>
          <span className={styles.featureNum}>{number}</span>
          <span>{title}</span>
        </h4>
        {children}
      </div>
    </li>
  );
}

export function GameSitePreviewBook({
  open,
  onClose,
  destinationUrl,
}: GameSitePreviewBookProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const [comingSoonOpen, setComingSoonOpen] = useState(false);

  const handleClose = () => {
    setComingSoonOpen(false);
    onClose();
  };

  const handleExploreClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      SHOW_COMING_SOON_NOTICE &&
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      setComingSoonOpen(true);
    }
  };

  useEffect(() => {
    if (comingSoonOpen) {
      noticeRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [comingSoonOpen]);

  useEffect(() => {
    const element = dialogRef.current;
    if (!open || !element) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();

    return () => {
      if (element.open) element.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected && previousFocus.getClientRects().length) {
        previousFocus.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby="game-platform-preview-title"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      className={styles.dialog}
    >
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close game platform preview"
        className={styles.closeButton}
        autoFocus
      >
        <LucideIcon name="close" size={20} />
      </button>

      <div className={styles.backdrop} onClick={handleClose}>
        <div
          className={styles.bookWrap}
          onClick={(event) => event.stopPropagation()}
        >
          <div className={styles.bookShell}>
            <div className={styles.spread}>
              <div className={styles.spine} aria-hidden="true" />

              {/* Left page: Introduction & Students */}
              <article className={`${styles.page} ${styles.leftPage}`}>
                <div className={styles.pageTopMeta}>
                  <span>Yuvaan 2027</span>
                  <span className={styles.pageBadge}>Platform Overview</span>
                </div>

                <h2
                  id="game-platform-preview-title"
                  className={styles.introHeading}
                >
                  YUVAAN 2027 — INTERACTIVE GAME PLATFORM
                </h2>

                <p className={styles.lead}>
                  A pre-event gaming competition open to students across
                  colleges. Participate in mini-games, take on QR-based
                  challenges, compete individually and in assigned teams, and
                  win exciting rewards.
                </p>

                <div className={styles.audienceHeader}>
                  <p className={styles.eyebrow}>For Students</p>
                  <h3 className={styles.sectionTitle}>
                    Play Games. Earn Points. Compete. Win Rewards.
                  </h3>
                  <p className={`${styles.sectionIntro} ${styles.redText}`}>
                    Earn points through games and challenges, then use them in
                    the Game Store to redeem exclusive sponsor coupons,
                    products, merchandise and other rewards.
                  </p>
                </div>

                <ul className={styles.featureList}>
                  <FeatureRow
                    number="01."
                    title="Student Registration & Profiles"
                    icon="user"
                  >
                    <p className={styles.featureText}>
                      Register, create your player profile and choose your
                      fantasy character.
                    </p>
                  </FeatureRow>

                  <FeatureRow
                    number="02."
                    title="Teams & Factions"
                    icon="users"
                  >
                    <p className={styles.featureText}>
                      Get assigned to a team, collaborate with fellow team
                      members and contribute points to improve your team&apos;s
                      overall ranking.
                    </p>
                  </FeatureRow>

                  <FeatureRow
                    number="03."
                    title="Browser Mini-Games"
                    icon="gamepad"
                  >
                    <p className={styles.featureText}>
                      Play quick browser-based games, compete with other
                      participants and earn points based on your performance.
                    </p>
                  </FeatureRow>

                  <FeatureRow
                    number="04."
                    title="QR-Based Challenges"
                    icon="qr"
                  >
                    <p className={styles.featureText}>
                      Scan QR codes at participating locations to unlock
                      additional challenges and levels, and earn more points.
                    </p>
                  </FeatureRow>

                  <FeatureRow
                    number="05."
                    title="Individual & Team Leaderboards"
                    icon="trophy"
                  >
                    <p className={`${styles.featureText} ${styles.redText}`}>
                      Track your individual ranking and your team&apos;s
                      progress. Compete for the top positions in both
                      leaderboards.
                    </p>
                  </FeatureRow>

                  <FeatureRow
                    number="06."
                    title="Game Store — Rewards & Offers"
                    icon="gift"
                  >
                    <p className={`${styles.featureText} ${styles.redText}`}>
                      Use your eligible game points to redeem exclusive sponsor
                      coupons, product offers, merchandise, swags and other
                      rewards.
                    </p>
                  </FeatureRow>
                </ul>

                <div className={styles.calloutBox}>
                  <h4 className={styles.calloutTitle}>
                    <LucideIcon name="award" size={16} />
                    <span>Final Competition &amp; Rewards</span>
                  </h4>
                  <p className={styles.calloutText}>
                    Top-ranked individual participants and teams win exciting
                    prizes and recognition. The competition culminates in a
                    final live event during Yuvaan 2027.
                  </p>
                </div>

                <div className={styles.actionRow}>
                  {comingSoonOpen && (
                    <div
                      ref={noticeRef}
                      role="status"
                      aria-live="polite"
                      className={styles.comingSoonNotice}
                    >
                      <div className={styles.comingSoonHeader}>
                        <p className={styles.comingSoonTitle}>
                          The Game Site is Coming Soon!
                        </p>
                        <button
                          type="button"
                          onClick={() => setComingSoonOpen(false)}
                          aria-label="Dismiss coming soon notice"
                          className={styles.comingSoonDismiss}
                        >
                          <LucideIcon name="close" size={16} />
                        </button>
                      </div>
                      <p className={styles.comingSoonText}>
                        We&apos;re working on the platform. You&apos;ll be able
                        to register, play games, take on challenges and compete
                        for rewards here.
                      </p>
                    </div>
                  )}
                  <div className={styles.actionDivider} />
                  <a
                    href={destinationUrl}
                    onClick={handleExploreClick}
                    className={styles.primaryAction}
                  >
                    <span>Explore the Game Site</span>
                    <LucideIcon name="arrow" size={16} />
                  </a>
                  <div className={styles.pageFooterMeta}>
                    <span>Student Guide</span>
                    <span>01</span>
                  </div>
                </div>
              </article>

              {/* Right page: Sponsors */}
              <article className={`${styles.page} ${styles.rightPage}`}>
                <div className={styles.pageTopMeta}>
                  <span>Sponsorship Brief</span>
                  <span className={styles.pageBadge}>Partner Value</span>
                </div>

                <div className={styles.audienceHeaderRight}>
                  <p className={`${styles.eyebrow} ${styles.eyebrowRed}`}>
                    For Sponsors
                  </p>
                  <h3 className={styles.sectionTitle}>
                    Promote Your Brand. Reach Students. Increase Engagement.
                  </h3>
                  <p className={styles.sectionIntro}>
                    Be part of an interactive student competition that brings
                    brands directly into the participant experience.
                  </p>
                  <p className={`${styles.sectionIntro} ${styles.redText}`}>
                    The platform features a dedicated Game Store, where students
                    can use their earned points to redeem products, coupons and
                    special offers. Sponsors can use this opportunity to
                    showcase their brand, promote products, distribute trial
                    products and attract potential customers.
                  </p>
                </div>

                <ul className={styles.featureList}>
                  <FeatureRow
                    number="01."
                    title="Branded Leaderboards & Challenges"
                    icon="chart"
                  >
                    <p className={styles.featureText}>
                      Associate your brand with individual or team leaderboards,
                      sponsored competitions and special challenges. Keep your
                      brand visible as participants follow rankings and compete.
                    </p>
                  </FeatureRow>

                  <FeatureRow
                    number="02."
                    title="QR Posters & College Promotions"
                    icon="megaphone"
                  >
                    <p className={`${styles.featureText} ${styles.redText}`}>
                      Feature your brand logo on QR challenge posters and
                      promotional materials distributed across participating
                      colleges. Extend your reach beyond IIIT Guwahati through
                      our inter-college promotions and campus outreach.
                    </p>
                  </FeatureRow>

                  <FeatureRow
                    number="03."
                    title="Player Bands & Event Branding"
                    icon="tag"
                  >
                    <p className={styles.featureText}>
                      Get your brand featured on player bands, wristbands and
                      other promotional materials distributed to participants.
                      Put your logo directly in the hands of students throughout
                      the competition.
                    </p>
                  </FeatureRow>

                  <FeatureRow
                    number="04."
                    title="Product Showcase & Merchandise Sales"
                    icon="store"
                  >
                    <p className={styles.featureText}>
                      Showcase your products and merchandise to students.
                      Promote your offerings, display products and explore
                      opportunities to sell directly to interested participants
                      through stalls and other promotional activities.
                    </p>
                  </FeatureRow>

                  <FeatureRow
                    number="05."
                    title="Game Store — Brand Coupons & Sponsored Rewards"
                    icon="ticket"
                  >
                    <p className={styles.featureText}>
                      List your brand&apos;s discount coupons, gift vouchers,
                      product samples, trial products and merchandise in the
                      Game Store. Students can redeem these offerings using
                      their earned game points, giving them an opportunity to
                      discover, experience and try your products.
                    </p>
                    <p className={styles.featureText}>
                      Use the Game Store to introduce new products, promote your
                      services, attract potential customers and build brand
                      awareness among students.
                    </p>
                  </FeatureRow>

                  <FeatureRow
                    number="06."
                    title="Sponsored Games & Activities"
                    icon="target"
                  >
                    <p className={styles.featureText}>
                      Promote your brand through sponsored mini-games, branded
                      QR challenges, special competitions and on-campus
                      activities. Associate your brand with activities that
                      students actively participate in.
                    </p>
                  </FeatureRow>
                </ul>

                <div className={styles.calloutBox}>
                  <h4 className={styles.calloutTitle}>
                    <LucideIcon name="sparkles" size={16} />
                    <span>Additional Brand Visibility &amp; Engagement</span>
                  </h4>
                  <ul className={styles.bulletList}>
                    <li>Brand placement across the Game Site.</li>
                    <li>
                      Digital promotional campaigns and social media visibility.
                    </li>
                    <li>Sponsor recognition during the final competition.</li>
                    <li>
                      Opportunities for on-ground brand activations and product
                      demonstrations.
                    </li>
                    <li>
                      Aggregate engagement, participation and reward-redemption
                      reports.
                    </li>
                  </ul>
                </div>

                <div className={styles.actionRow}>
                  <div className={styles.actionDivider} />
                  <Link
                    href="/contact"
                    onClick={handleClose}
                    className={styles.sponsorAction}
                  >
                    <span>Contact the Yuvaan Sponsorship Team</span>
                    <LucideIcon name="arrow" size={16} />
                  </Link>
                  <div className={styles.pageFooterMeta}>
                    <span>Sponsor Overview</span>
                    <span>02</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
