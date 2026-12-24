"use client";

import { useState } from "react";
import { GameSitePreviewBook } from "@/components/ui/GameSitePreviewBook";
import styles from "./page.module.css";

export function GameWorldPreviewTrigger() {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <>
      <div className={styles.previewCtaWrap}>
        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={previewOpen}
          className={styles.previewCta}
        >
          <span>Explore the Game Platform</span>
          <span className={styles.previewCtaArrow} aria-hidden="true">
            &rarr;
          </span>
        </button>
      </div>

      <GameSitePreviewBook
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        destinationUrl="/game-world"
      />
    </>
  );
}
