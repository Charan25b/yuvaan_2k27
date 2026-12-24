"use client";

import { useId, useState, useTransition } from "react";
import type { EntryRow, Values } from "@/lib/content/edits";
import type { Field } from "@/lib/content/fields";
import { saveWords } from "./actions";
import styles from "./admin.module.css";
import { Fields } from "./Fields";
import { ABOUT_SECTIONS, longest, PAGE_SECTIONS } from "./sections";
import { attempt, Head, useLeaveGuard, useTools } from "./shared";

type Part = { id: string; label: string; hint?: string; page: string; fields: Field[]; defaults: Record<string, string> };

const aboutParts: Part[] = ABOUT_SECTIONS.map(({ id, label, hint, strings }) => ({
  id, label, hint, page: id === "culture" ? "/about" : `/about#${id}`,
  defaults: Object.fromEntries(strings.map((text) => [text, text])),
  fields: strings.map((text) => ({ key: text, label: text.length > 48 ? `${text.slice(0, 46).trim()}…` : text, kind: text.length > 60 ? "long" : "text", max: longest(text), required: true, builtIn: text })),
}));

export function Words({ kind, rows, dirty, setDirty }: { kind: "pages" | "about"; rows: EntryRow[]; dirty: boolean; setDirty: (value: boolean) => void }) {
  const { ask } = useTools();
  const parts: Part[] = kind === "pages" ? PAGE_SECTIONS : aboutParts;
  const [at, setAt] = useState(parts[0].id);
  const part = parts.find((item) => item.id === at)!;
  const row = rows.find((item) => item.collection === kind && item.id === at);
  const id = useId();
  useLeaveGuard(dirty);
  const choose = async (next: string) => {
    if (dirty && !await ask({ title: "Leave without saving?", text: "The changes you typed here have not been saved.", action: "Leave", back: "Keep editing" })) return;
    setDirty(false);
    setAt(next);
  };
  return (
    <>
      <Head title={kind === "pages" ? "Page text" : "About text"} page={part.page} />
      <div className={styles.filters}>
        <label htmlFor={id}>
          <span>{kind === "pages" ? "Page" : "Part"}</span>
          <select id={id} value={at} onChange={(event) => void choose(event.target.value)}>
            {parts.map((item) => <option key={item.id} value={item.id}>{item.label}{item.hint ? ` (${item.hint})` : ""}</option>)}
          </select>
        </label>
      </div>
      <Sheet key={`${kind} ${at} ${row?.stamp ?? ""}`} kind={kind} part={part} row={row} dirty={dirty} setDirty={setDirty} />
    </>
  );
}

function Sheet({ kind, part, row, dirty, setDirty }: { kind: "pages" | "about"; part: Part; row?: EntryRow; dirty: boolean; setDirty: (value: boolean) => void }) {
  const { toast, ask } = useTools();
  const [values, setValues] = useState<Values>(() => ({ ...part.defaults, ...(row?.data as Values) }));
  const [error, setError] = useState<{ field?: string; text: string } | null>(null);
  const [busy, start] = useTransition();
  const save = (next: Values, done: string) => start(async () => {
    const result = await attempt(saveWords(kind, part.id, row?.stamp ?? null, next));
    if (!result.ok) return setError({ field: result.field, text: result.error });
    setError(null);
    setDirty(false);
    if (next === part.defaults) setValues(part.defaults);
    toast(done);
  });
  return (
    <form className={styles.sheet} noValidate onSubmit={(event) => { event.preventDefault(); save(values, "Saved. It is on the website now."); }}>
      <Fields fields={part.fields} values={values} error={error} change={(key, value) => { setValues((old) => ({ ...old, [key]: value })); setDirty(true); }} />
      <footer>
        {error && <p className={styles.problem} role="alert">{error.text}</p>}
        <button className={styles.primary} disabled={busy || !dirty}>{busy ? "Saving…" : "Save"}</button>
        {row && <button type="button" className={styles.plain} disabled={busy} onClick={async () => {
          if (await ask({ title: `Reset ${part.label}?`, text: "All the text here goes back to the built-in version. You can still undo this from the overview.", action: "Reset" })) save(part.defaults, "Back to the built-in text");
        }}>Reset to built-in</button>}
      </footer>
    </form>
  );
}
