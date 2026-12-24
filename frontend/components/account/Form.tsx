"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import styles from "./Account.module.css";

export function Field({ name, label, type = "text", auto, min, max, hint }: {
  name: string; label: string; type?: string; auto: string; min?: number; max?: number; hint?: string;
}) {
  const [shown, setShown] = useState(false);
  const secret = type === "password";
  return (
    <div className={styles.field}>
      <label htmlFor={`account-${name}`}>{label}</label>
      <span className={styles.inputWrap}>
        <input id={`account-${name}`} name={name} type={secret && shown ? "text" : type} autoComplete={auto} minLength={min} maxLength={max ?? 254} required
          aria-describedby={hint ? `account-${name}-hint` : undefined} />
        {secret && (
          <button type="button" className={styles.show} aria-pressed={shown} aria-label={`Show ${label.toLowerCase()}`} onClick={() => setShown(!shown)}>
            {shown ? "Hide" : "Show"}
          </button>
        )}
      </span>
      {hint && <small id={`account-${name}-hint`}>{hint}</small>}
    </div>
  );
}

export function AccountForm({ action, submit, children }: {
  action: (values: Record<string, string>) => Promise<string | null>;
  submit: string;
  children?: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setBusy(true);
    setError(null);
    const timer = setTimeout(() => setSlow(true), 4000);
    const problem = await action(values);
    clearTimeout(timer);
    if (!alive.current) return;
    setSlow(false);
    setBusy(false);
    setError(problem);
  }

  return (
    <form className={styles.form} onSubmit={send} aria-busy={busy}>
      {children}
      {error && <p className={styles.problem} role="alert">{error}</p>}
      <button type="submit" className={styles.submit} disabled={busy}>{busy ? "One moment…" : submit}</button>
      {slow && <p className={styles.note} role="status">This can take up to a minute the first time.</p>}
    </form>
  );
}
