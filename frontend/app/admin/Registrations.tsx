"use client";

import { useEffect, useState } from "react";
import { toCsv, type Entrant } from "@/lib/registration";
import { loadRegistrations } from "./actions";
import styles from "./admin.module.css";
import { attempt, Head, When } from "./shared";

export function Registrations() {
  const [entrants, setEntrants] = useState<Entrant[] | null>(null);
  const [error, setError] = useState("");
  const [event, setEvent] = useState("");

  useEffect(() => {
    let current = true;
    attempt(loadRegistrations()).then((result) => {
      if (!current) return;
      if (result.ok) setEntrants(result.entrants);
      else setError(result.error);
    });
    return () => { current = false; };
  }, []);

  const events = new Map(entrants?.map((item) => [item.slug, item.event]));
  const shown = entrants?.filter((item) => !event || item.slug === event) ?? [];
  const download = () => {
    const url = URL.createObjectURL(new Blob(["\ufeff", toCsv(shown)], { type: "text/csv;charset=utf-8" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: `yuvaan-registrations${event && `-${event}`}.csv` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <Head title="Registrations" page="/events" />
      {error && <p className={styles.empty} role="alert">{error}</p>}
      {!entrants && !error && <p className={styles.empty} role="status">Loading registrations…</p>}
      {entrants && !entrants.length && <p className={styles.empty}>Nobody has registered yet. Set an event’s Registration to Open under Events to let visitors sign up.</p>}
      {shown.length > 0 && (
        <>
          <div className={styles.tabs} role="group" aria-label="Show">
            <button type="button" aria-pressed={!event} onClick={() => setEvent("")}>All ({entrants!.length})</button>
            {[...events].map(([slug, title]) => <button key={slug} type="button" aria-pressed={event === slug} onClick={() => setEvent(slug)}>{title} ({entrants!.filter((item) => item.slug === slug).length})</button>)}
          </div>
          <button type="button" className={styles.plain} onClick={download}>Download as spreadsheet</button>
          <ul className={`${styles.lines} ${styles.entrants}`}>
            {shown.map((item) => (
              <li key={item.id}>
                <p><strong>{item.name}</strong><span>{item.event}, <a href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a></span></p>
                <When at={item.at} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
