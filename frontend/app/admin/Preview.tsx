import type { CSSProperties } from "react";
import type { Values } from "@/lib/content/edits";
import { eventArt } from "@/lib/data/eventArt";
import styles from "./admin.module.css";

const text = (value: unknown) => (Array.isArray(value) ? value.filter(Boolean).join(", ") : typeof value === "string" ? value : "");

export function Preview({ kind, values }: { kind: string; values: Values }) {
  const get = (key: string) => text(values[key]);
  if (kind === "events") {
    const art = eventArt({ id: "", slug: "", look: get("look"), cover: get("cover") });
    return (
      <div className={styles.gem} style={{ "--gem": art.gem, "--accent": art.accent, "--base": art.base, "--mask": `url(${art.crystal})` } as CSSProperties}>
        <div className={styles.gemStone}><img src={art.artwork} alt="" /></div>
        <strong>{get("title") || "Event name"}</strong>
        <span>{get("category")}</span>
      </div>
    );
  }
  if (kind === "teams") {
    return (
      <div className={styles.board} style={{ "--board": get("color") || "#333333", "--accent": get("accent") || "#ffffff" } as CSSProperties}>
        <b>{get("symbol")}</b><strong>{get("name") || "Team name"}</strong><em>{get("faction")}</em><p>{get("description")}</p>
      </div>
    );
  }
  const image = get("photo") || get("src") || get("logo") || get("image");
  const secret = kind === "sponsors" && values.secret === true;
  const title = secret ? "Announcement incoming" : get("name") || get("title") || get("caption") || get("label");
  const lines = [get("role"), get("alias"), get("tier"), get("time"), get("venue"), get("price"), get("tag"), get("when"), get("emails"), get("phones")].filter(Boolean);
  return (
    <div className={styles.polaroid} data-kind={kind}>
      {image && !secret && <img src={image} alt="" />}
      <strong>{title || "Preview"}</strong>
      {lines.length > 0 && <span>{lines.join(" · ")}</span>}
      {!secret && (get("description") || get("details")) && <p>{get("description") || get("details")}</p>}
    </div>
  );
}
