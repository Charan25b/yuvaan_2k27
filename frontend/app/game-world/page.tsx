import type { Metadata } from "next";
import { GameWorldPreviewTrigger } from "./GameWorldPreviewTrigger";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Game site | Yuvaan 2027",
  description: "The Yuvaan 2027 game site: mini-games, campus QR challenges and leaderboards.",
};

export default function GameWorldPage() {
  return (
    <div className={styles.page}>
      <h1 data-open="title">Game <span>site</span></h1>
      <p data-rise="">Mini-games, QR challenges around campus and a leaderboard.</p>
      <GameWorldPreviewTrigger />
    </div>
  );
}
