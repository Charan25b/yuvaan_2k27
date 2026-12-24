"use client";

import { useId, useState, type DragEvent } from "react";
import type { Values } from "@/lib/content/edits";
import type { Field } from "@/lib/content/fields";
import styles from "./admin.module.css";
import { sendPicture } from "./upload";

type Props = { field: Field; value: unknown; error?: string; change: (value: unknown) => void };

export function Fields({ fields, values, error, change, busy }: {
  fields: Field[];
  values: Values;
  error?: { field?: string; text: string } | null;
  change: (key: string, value: unknown) => void;
  busy?: (value: boolean) => void;
}) {
  return (
    <div className={styles.fields}>
      {fields.map((field) => (
        <div key={field.key} data-half={field.half || undefined}>
          {field.kind === "image"
            ? <Picture field={field} value={values[field.key]} error={error?.field === field.key ? error.text : undefined} change={(value) => change(field.key, value)} busy={busy} />
            : <Control field={field} value={values[field.key]} error={error?.field === field.key ? error.text : undefined} change={(value) => change(field.key, value)} />}
        </div>
      ))}
    </div>
  );
}

function Control({ field, value, error, change }: Props) {
  const id = useId();
  const [lines, setLines] = useState(() => (Array.isArray(value) ? value.join("\n") : ""));
  const words = typeof value === "string" ? value : "";
  const shared = { id, "aria-invalid": Boolean(error) || undefined, "aria-describedby": error || field.hint ? `${id}-note` : undefined, "data-field": field.key, "aria-label": field.builtIn };
  const near = field.max && field.max >= 20 && words.length > field.max * 0.8;
  if (field.kind === "toggle") {
    return (
      <label className={styles.toggle}>
        <input {...shared} type="checkbox" role="switch" checked={value === true} onChange={(event) => change(event.target.checked)} />
        <span>{field.label}</span>
      </label>
    );
  }
  return (
    <div className={styles.field}>
      {field.builtIn === undefined && <label htmlFor={id}>{field.label}{!field.required && <i> (optional)</i>}</label>}
      {field.kind === "select" ? (
        <select {...shared} value={words} onChange={(event) => change(event.target.value)}>
          {(!field.required || !field.options?.some((option) => option.value === words)) && <option value="">{field.required ? "Choose one" : "None"}</option>}
          {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : field.kind === "long" || field.kind === "list" ? (
        <textarea {...shared} rows={field.kind === "list" ? Math.max(3, lines.split("\n").length) : Math.max(3, Math.ceil(words.length / 55))} maxLength={field.max}
          value={field.kind === "list" ? lines : words}
          onChange={(event) => { if (field.kind === "list") { setLines(event.target.value); change(event.target.value.split("\n")); } else change(event.target.value); }} />
      ) : field.kind === "color" ? (
        <span className={styles.colour}>
          <input type="color" aria-label={`${field.label} picker`} value={/^#[0-9a-f]{6}$/i.test(words) ? words : "#000000"} onChange={(event) => change(event.target.value)} />
          <input {...shared} type="text" value={words} maxLength={7} spellCheck={false} onChange={(event) => change(event.target.value)} />
        </span>
      ) : (
        <input {...shared} type={field.kind === "link" ? "url" : "text"} inputMode={field.kind === "link" ? "url" : undefined} placeholder={field.kind === "link" ? "https://" : undefined} value={words} maxLength={field.max} onChange={(event) => change(event.target.value)} />
      )}
      {(error || field.hint) && <small id={`${id}-note`} data-bad={Boolean(error) || undefined}>{error ?? field.hint}</small>}
      {field.builtIn !== undefined && words !== field.builtIn && <small>Built-in: {field.builtIn}</small>}
      {near && <small>{field.max! - words.length} characters left</small>}
    </div>
  );
}

function Picture({ field, value, error, change, busy }: Props & { busy?: (value: boolean) => void }) {
  const id = useId();
  const [state, setState] = useState<{ sending?: boolean; error?: string; over?: boolean }>({});
  const src = typeof value === "string" ? value : "";
  const problem = state.error ?? error;
  const take = async (file?: File) => {
    if (!file || state.sending) return;
    setState({ sending: true });
    busy?.(true);
    const result = await sendPicture(file);
    busy?.(false);
    setState(result.ok ? {} : { error: result.error });
    if (result.ok) change(result.src);
  };
  const drop = (event: DragEvent) => {
    event.preventDefault();
    void take(event.dataTransfer.files[0]);
  };
  return (
    <div className={styles.field}>
      <span id={`${id}-name`}>{field.label}{!field.required && <i> (optional)</i>}</span>
      <div className={styles.picture} data-over={state.over || undefined}
        onDragOver={(event) => { event.preventDefault(); if (!state.over) setState((old) => ({ ...old, over: true })); }}
        onDragLeave={() => setState((old) => ({ ...old, over: false }))} onDrop={drop}>
        {src ? <img src={src} alt="" /> : <p>No picture yet</p>}
        <div>
          <label className={styles.plain} aria-disabled={state.sending || undefined}>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" aria-labelledby={`${id}-name`} data-field={field.key} disabled={state.sending}
              onChange={(event) => { void take(event.target.files?.[0]); event.target.value = ""; }} />
            {state.sending ? "Uploading…" : src ? "Replace" : "Choose picture"}
          </label>
          {src && !field.required && <button type="button" className={styles.plain} onClick={() => change("")}>Remove</button>}
        </div>
      </div>
      {(problem || field.hint) && <small data-bad={Boolean(problem) || undefined} role={problem ? "alert" : undefined}>{problem ?? field.hint}</small>}
    </div>
  );
}
