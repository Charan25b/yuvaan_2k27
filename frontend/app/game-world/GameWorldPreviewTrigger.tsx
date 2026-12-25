"use client";

import { useState } from "react";
import { usePage } from "@/components/content/ContentProvider";
import { GameSitePreviewBook } from "@/components/ui/GameSitePreviewBook";
import styles from "./page.module.css";

export function GameWorldPreviewTrigger() {
  const { gameUrl } = usePage("site");
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <>
      <div className={styles.actions} data-rise="">
        {gameUrl
          ? <a href={gameUrl} className={styles.play}>Play now</a>
          : <strong className={styles.soon}>Coming soon</strong>}
        <button type="button" className={styles.look} onClick={() => setPreviewOpen(true)} aria-haspopup="dialog" aria-expanded={previewOpen}>
          Look inside
        </button>
      </div>
      <GameSitePreviewBook open={previewOpen} onClose={() => setPreviewOpen(false)} destinationUrl={gameUrl || "/game-world"} />
    </>
  );
}
