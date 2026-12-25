import type { CSSProperties } from "react";
import Image from "next/image";
import { eventArt } from "@/lib/data/eventArt";
import type { EventItem } from "@/lib/data/festivalData";
import { panelStyle } from "./panelCuts";
import styles from "./EventSelect.module.css";

interface PanelProps {
  event: EventItem;
  offset: number;
  select: () => void;
  open: () => void;
}

export function EventPanel({ event, offset, select, open }: PanelProps) {
  const { page, pop, scene, figure, artwork } = eventArt(event);
  const active = offset === 0;

  return (
    <article className={styles.panel} data-distance={Math.min(4, Math.abs(offset))} data-active={active || undefined}
      style={{ ...panelStyle(offset), "--page": page, "--pop": pop } as CSSProperties}
      aria-hidden={!active} aria-label={event.title} aria-roledescription="slide">
      <span className={styles.drop} />
      <span className={styles.gutter} />
      <span className={styles.ink} />
      <div className={styles.face}>
        <div className={styles.scene}><Image src={scene} alt="" fill unoptimized loading="eager" draggable={false} /></div>
        <span className={styles.shade} />
      </div>
      <div className={styles.free}>
        <div className={styles.figure}>
          {active && (
            <svg className={styles.burst} data-burst="" viewBox="-100 -100 200 200" aria-hidden="true">
              <path d="M8-98 20-52 57-82 46-39 96-44 58-10 99 14 55 20 74 63 31 42 22 97-2 50-37 88-34 42-84 54-51 17-98 2-54-12-83-52-38-39-41-86-10-50Z" />
            </svg>
          )}
          <div className={figure ? styles.cutout : styles.photo} data-slam="">
            <Image src={figure ?? artwork} alt="" fill unoptimized loading="eager" draggable={false} />
          </div>
        </div>
      </div>
      <span className={styles.name}><b>{event.title}</b></span>
      <button type="button" className={styles.hit}
        aria-label={active ? `Open ${event.title} book` : `Show ${event.title}`}
        aria-haspopup={active ? "dialog" : undefined}
        tabIndex={active ? 0 : -1} onClick={active ? open : select} />
    </article>
  );
}
