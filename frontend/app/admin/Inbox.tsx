"use client";

import { useState, useTransition } from "react";
import { deleteMessage, markMessage } from "./actions";
import styles from "./admin.module.css";
import type { Message } from "./page";
import { attempt, Head, useTools, When } from "./shared";

const states = [["", "All"], ["new", "New"], ["read", "Read"], ["done", "Done"]];

export function Inbox({ messages }: { messages: Message[] }) {
  const { toast, ask } = useTools();
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState("");
  const [busy, start] = useTransition();
  const shown = messages.filter((message) => !filter || message.status === filter || message.id === open);
  const mark = (id: string, status: string) => start(async () => {
    const result = await attempt(markMessage(id, status));
    if (!result.ok) toast(result.error, true);
  });
  return (
    <>
      <Head title="Messages" page="/contact" />
      <div className={styles.tabs} role="group" aria-label="Show">
        {states.map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => { setFilter(id); setOpen(""); }}>{label} ({id ? messages.filter((message) => message.status === id).length : messages.length})</button>)}
      </div>
      {shown.length ? (
        <ul className={styles.inbox}>
          {shown.map((message) => (
            <li key={message.id} data-status={message.status}>
              <button type="button" aria-expanded={open === message.id} onClick={() => {
                setOpen(open === message.id ? "" : message.id);
                if (message.status === "new" && open !== message.id) mark(message.id, "read");
              }}>
                <strong>{message.name}</strong><span>{message.topic}</span><When at={message.at} />
              </button>
              {open === message.id && (
                <div>
                  <p>{message.body}</p>
                  <dl><dt>Email</dt><dd>{message.email}</dd>{message.college && <><dt>College</dt><dd>{message.college}</dd></>}</dl>
                  <div className={styles.row}>
                    <a className={styles.primary} href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.topic}, Yuvaan`)}`}>Reply by email</a>
                    <button type="button" className={styles.plain} disabled={busy} onClick={() => mark(message.id, message.status === "done" ? "read" : "done")}>{message.status === "done" ? "Reopen" : "Mark as done"}</button>
                    <button type="button" className={styles.plain} disabled={busy} onClick={async () => {
                      if (!await ask({ title: "Delete this message?", text: `The message from ${message.name} will be gone for good.`, action: "Delete" })) return;
                      start(async () => { const result = await attempt(deleteMessage(message.id)); toast(result.ok ? "Message deleted" : result.error, !result.ok); });
                    }}>Delete</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : <p className={styles.empty}>{messages.length ? "No messages here." : "Messages sent from the contact page will show up here."}</p>}
      {messages.length === 500 && <p className={styles.empty}>Showing the latest 500 messages.</p>}
    </>
  );
}
