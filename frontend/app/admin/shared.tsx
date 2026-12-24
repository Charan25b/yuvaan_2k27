"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Result } from "./actions";
import styles from "./admin.module.css";

type Ask = { title: string; text: string; action: string; back?: string };
type Tools = { toast: (text: string, bad?: boolean) => void; ask: (question: Ask) => Promise<boolean> };
const ToolsContext = createContext<Tools>({ toast: () => {}, ask: async () => false });
export const useTools = () => useContext(ToolsContext);

export function ToolsProvider({ children }: { children: ReactNode }) {
  const [note, setNote] = useState<{ text: string; bad?: boolean; key: number } | null>(null);
  const [question, setQuestion] = useState<Ask | null>(null);
  const answer = useRef<(value: boolean) => void>(() => {});
  const dialog = useRef<HTMLDialogElement>(null);
  const [tools] = useState<Tools>(() => ({
    toast: (text, bad) => setNote({ text, bad, key: Date.now() }),
    ask: (next) => new Promise((resolve) => { answer.current = resolve; setQuestion(next); }),
  }));
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), note.bad ? 8000 : 4000);
    return () => clearTimeout(timer);
  }, [note]);
  useEffect(() => {
    if (question) dialog.current?.showModal();
  }, [question]);
  const close = (value: boolean) => {
    dialog.current?.close();
    setQuestion(null);
    answer.current(value);
  };
  return (
    <ToolsContext value={tools}>
      {children}
      <div className={styles.toasts} role="status" popover="manual" ref={(node) => { if (node && note) { node.hidePopover(); node.showPopover(); } }}>
        {note && <p key={note.key} data-bad={note.bad || undefined}>{note.text}</p>}
      </div>
      <dialog ref={dialog} className={styles.ask} aria-labelledby="panel-ask" onCancel={(event) => { event.preventDefault(); event.stopPropagation(); close(false); }}>
        {question && (
          <>
            <h2 id="panel-ask">{question.title}</h2>
            <p>{question.text}</p>
            <div className={styles.row}>
              <button type="button" className={styles.danger} onClick={() => close(true)}>{question.action}</button>
              <button type="button" className={styles.plain} onClick={() => close(false)}>{question.back ?? "Cancel"}</button>
            </div>
          </>
        )}
      </dialog>
    </ToolsContext>
  );
}

const lost = { ok: false as const, error: "The site could not be reached. Check your connection and try again." };
export const attempt = <T,>(work: Promise<Result<T>>): Promise<Result<T>> => work.catch(() => lost);

export function useLeaveGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);
}

const stampOf = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
export const When = ({ at }: { at: string }) => <time dateTime={at} suppressHydrationWarning>{stampOf.format(new Date(at))}</time>;

export function Head({ title, children, page }: { title: string; children?: ReactNode; page?: string }) {
  return (
    <header className={styles.head}>
      <h1>{title}</h1>
      <div className={styles.row}>
        {page && <a className={styles.plain} href={page} target="_blank" rel="noreferrer">View page</a>}
        {children}
      </div>
    </header>
  );
}
