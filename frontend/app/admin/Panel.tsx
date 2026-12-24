"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type MouseEvent } from "react";
import type { Admin } from "@/lib/server/auth";
import { signOut, undoChange } from "./actions";
import styles from "./admin.module.css";
import { Inbox } from "./Inbox";
import { Items } from "./Items";
import type { PanelData } from "./page";
import { SECTIONS } from "./sections";
import { attempt, Head, ToolsProvider, useTools, When } from "./shared";
import { People } from "./People";
import { Registrations } from "./Registrations";
import { Words } from "./Words";

const names = Object.fromEntries(SECTIONS.map((section) => [section.id, section.label]));
const groups: [string, [string, string][]][] = [
  ["", [["", "Overview"], ["messages", "Messages"], ["registrations", "Registrations"]]],
  ["Festival", ["events", "schedule", "teams", "members", "sponsors", "merchandise"].map((id) => [id, names[id]])],
  ["Pictures", ["areas", "photos", "hero", "aboutPhotos"].map((id) => [id, names[id]])],
  ["Words", [["pages", "Page text"], ["about", "About text"], ["contacts", names.contacts], ["topics", names.topics]]],
  ["Panel", [["people", "Staff and account"]]],
];

export function Panel(props: { admin: Admin; data: PanelData }) {
  return <ToolsProvider><Desk {...props} /></ToolsProvider>;
}

function Desk({ admin, data }: { admin: Admin; data: PanelData }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const { ask, toast } = useTools();
  const [leaving, leave] = useTransition();
  const main = useRef<HTMLDivElement>(null);
  const at = params.get("s") ?? "";
  const section = SECTIONS.find((item) => item.id === at);

  const go = async (id: string) => {
    if (dirty && !await ask({ title: "Leave without saving?", text: "The changes you typed here have not been saved.", action: "Leave", back: "Keep editing" })) return;
    setDirty(false);
    setOpen(false);
    history.pushState(null, "", id ? `${pathname}?s=${id}` : pathname);
    main.current?.focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: "instant" });
  };
  const follow = (id: string) => (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    void go(id);
  };
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);

  return (
    <div className={styles.desk}>
      <aside className={styles.side} data-open={open || undefined}>
        <div className={styles.sideTop}>
          <p className={styles.brand}>Yuvaan</p>
          <button type="button" className={styles.menu} aria-expanded={open} aria-controls="panel-menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        </div>
        <nav id="panel-menu" aria-label="Panel">
          {groups.map(([title, links]) => (
            <div key={title || "top"}>
              {title && <h2>{title}</h2>}
              <ul>
                {links.map(([id, label]) => (
                  <li key={id}>
                    <a href={id ? `?s=${id}` : pathname} aria-current={at === id ? "page" : undefined} onClick={follow(id)}>
                      {label}{id === "messages" && data.unread > 0 && <b aria-label={`${data.unread} new`}>{data.unread}</b>}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className={styles.sideEnd}>
            <a href="/" target="_blank" rel="noreferrer">Open website</a>
            <button type="button" disabled={leaving} onClick={() => leave(async () => { const result = await attempt(signOut()); if (!result.ok) toast(result.error, true); })}>Sign out</button>
          </div>
        </nav>
      </aside>
      <div className={styles.main} ref={main} tabIndex={-1} key={at}>
        {section ? <Items section={section} rows={data.rows} />
          : at === "messages" ? <Inbox messages={data.messages} />
          : at === "registrations" ? <Registrations />
          : at === "pages" || at === "about" ? <Words kind={at} rows={data.rows} dirty={dirty} setDirty={setDirty} />
          : at === "people" ? <People admin={admin} staff={data.staff} />
          : <Overview admin={admin} data={data} go={follow} />}
      </div>
    </div>
  );
}

function Overview({ admin, data, go }: { admin: Admin; data: PanelData; go: (id: string) => (event: MouseEvent) => void }) {
  const { toast } = useTools();
  const [busy, start] = useTransition();
  const fresh = data.messages.filter((message) => message.status === "new").slice(0, 4);
  return (
    <>
      <Head title={`Hi, ${admin.name.split(" ")[0]}`} />
      <section className={styles.block}>
        <h2>New messages</h2>
        {fresh.length ? (
          <ul className={styles.lines}>
            {fresh.map((message) => (
              <li key={message.id}>
                <a href="?s=messages" onClick={go("messages")}><strong>{message.name}</strong><span>{message.topic}</span></a>
                <When at={message.at} />
              </li>
            ))}
          </ul>
        ) : <p className={styles.empty}>No unread messages.</p>}
      </section>
      <section className={styles.block}>
        <h2>Recent changes</h2>
        {data.changes.length ? (
          <ul className={styles.lines}>
            {data.changes.map((change) => (
              <li key={change.id}>
                <p><strong>{change.label}</strong><span>{change.action} by {change.actor}{names[change.collection] ? `, ${names[change.collection]}` : ""}</span></p>
                <When at={change.at} />
                <button type="button" className={styles.plain} disabled={busy} aria-label={`Undo: ${change.label} ${change.action}`} onClick={() => start(async () => {
                  const result = await attempt(undoChange(change.id));
                  toast(result.ok ? `${change.label} is back to how it was` : result.error, !result.ok);
                })}>Undo</button>
              </li>
            ))}
          </ul>
        ) : <p className={styles.empty}>Nothing has been changed yet. The website is showing its built-in content.</p>}
      </section>
    </>
  );
}
