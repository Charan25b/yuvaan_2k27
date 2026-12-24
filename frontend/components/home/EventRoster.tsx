import { type CSSProperties, useRef } from "react";
import Image from "next/image";
import { calm, gsap, useGSAP } from "@/app/about/motion";
import { eventArt } from "@/lib/data/eventArt";
import type { EventItem } from "@/lib/data/festivalData";
import styles from "./EventSelect.module.css";

export function EventRoster({ events, index, select }: {
  events: EventItem[]; index: number; select: (i: number) => void;
}) {
  const cursor = useRef<HTMLSpanElement>(null);
  const half = Math.ceil(events.length / 2);

  useGSAP(() => {
    const mark = cursor.current;
    const row = mark?.parentElement;
    if (!mark || !row) return;
    const place = (duration: number) => {
      const tile = row.children[index] as HTMLElement;
      gsap.to(mark, { x: tile.offsetLeft, y: tile.offsetTop, width: tile.offsetWidth, height: tile.offsetHeight, duration, ease: "power3.out", overwrite: true });
    };
    place(calm() || !mark.dataset.placed ? 0 : 0.42);
    mark.dataset.placed = "true";
    let watching = false;
    const sizes = new ResizeObserver(() => { if (watching) place(0); watching = true; });
    sizes.observe(row);
    return () => sizes.disconnect();
  }, { dependencies: [index], revertOnUpdate: false });

  return (
    <div className={styles.roster} style={{ "--cols": half, "--long": events.length > 8 ? half : events.length } as CSSProperties}>
      {events.map((event, i) => {
        const { page, pop, scene, figure, artwork } = eventArt(event);
        return (
          <button key={event.id} type="button" aria-label={`Show ${event.title}`} aria-current={i === index}
            style={{ "--page": page, "--pop": pop } as CSSProperties} onClick={() => select(i)}>
            <span>
              <Image src={scene} alt="" fill sizes="110px" draggable={false} />
              <Image src={figure ?? artwork} alt="" fill sizes="110px" draggable={false} data-photo={!figure || undefined} />
            </span>
          </button>
        );
      })}
      <span ref={cursor} className={styles.cursor} aria-hidden="true"><b>1P</b></span>
    </div>
  );
}
