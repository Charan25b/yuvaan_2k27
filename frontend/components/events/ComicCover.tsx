import Image from "next/image";
import type { EventItem } from "@/lib/data/festivalData";
import styles from "./ComicVault.module.css";

type Props = { event: EventItem; artwork: string; issue: number; lazy?: boolean };

export function ComicCover({ event, artwork, issue, lazy }: Props) {
  const number = String(issue).padStart(2, "0");
  return (
    <span className={styles.cover}>
      <span className={styles.photo}>
        <Image src={artwork} alt="" draggable={false} fill unoptimized loading={lazy ? "lazy" : "eager"} />
      </span>
      <span className={styles.banner}>
        <span className={styles.brand}>Yuvaan ’27</span>
        <span className={styles.number}>Issue <b>#{number}</b></span>
      </span>
      <span className={styles.title} data-long={event.title.length > 14}>
        {event.title}
      </span>
      <span className={styles.barcode} aria-hidden="true" />
      <span className={styles.spine} aria-hidden="true" />
    </span>
  );
}
