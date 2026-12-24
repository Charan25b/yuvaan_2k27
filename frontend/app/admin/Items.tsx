"use client";

import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useLayoutEffect, useMemo, useRef, useState, useTransition, type PointerEvent } from "react";
import { applyEdits, toEdits, type EntryRow, type Values } from "@/lib/content/edits";
import { hideItem, orderItems, removeItem, saveItem } from "./actions";
import styles from "./admin.module.css";
import { Fields } from "./Fields";
import { Preview } from "./Preview";
import { fieldsFor, findSection, type Item, type Section } from "./sections";
import { attempt, Head, useLeaveGuard, useTools } from "./shared";
import { sendPicture } from "./upload";

gsap.registerPlugin(Flip);
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
type Target = { item: Item | null; stamp: string | null };

export function Items({ section, rows }: { section: Section; rows: EntryRow[] }) {
  const { toast, ask } = useTools();
  const [busy, start] = useTransition();
  const [moved, setMoved] = useState<string[] | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [group, setGroup] = useState("");
  const [search, setSearch] = useState("");
  const [sending, setSending] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const flip = useRef<Flip.FlipState | null>(null);
  const settling = useRef(0);
  const drag = useRef<{ id: string; order: string[] } | null>(null);

  const edits = useMemo(() => toEdits(rows), [rows]);
  const everything = useMemo(() => applyEdits(section.defaults, toEdits(rows.map((row) => (row.hidden ? { ...row, hidden: false } : row)))[section.id]), [rows, section]);
  const status = useMemo(() => new Map(rows.filter((row) => row.collection === section.id).map((row) => [row.id, row])), [rows, section]);
  const originals = useMemo(() => new Set(section.defaults.map((item) => item.id)), [section]);
  const groups = useMemo(() => {
    const parent = section.parent && findSection(section.parent.section);
    return parent ? applyEdits(parent.defaults, edits[parent.id]).map((item) => ({ id: item.id, name: parent.title(item) })) : [];
  }, [edits, section]);
  const strays = section.parent ? everything.filter((item) => !groups.some((option) => option.id === item[section.parent!.key])) : [];
  const picked = group || groups[0]?.id || "";

  const items = useMemo(() => {
    if (!moved) return everything;
    const byId = new Map(everything.map((item) => [item.id, item]));
    return [...moved.flatMap((id) => byId.get(id) ?? []), ...everything.filter((item) => !moved.includes(item.id))];
  }, [everything, moved]);
  const inGroup = section.parent ? items.filter((item) => (picked === "?" ? strays.includes(item) : item[section.parent!.key] === picked)) : items;
  const query = search.trim().toLowerCase();
  const shown = query ? inGroup.filter((item) => `${section.title(item)} ${section.note?.(item) ?? ""}`.toLowerCase().includes(query)) : inGroup;
  const grid = Boolean(section.sized);

  useLayoutEffect(() => {
    if (!flip.current) return;
    if (!still()) Flip.from(flip.current, { duration: 0.28, ease: "power3.out" });
    flip.current = null;
  }, [items]);

  const reorder = (id: string, beside: string, order: string[]) => {
    const from = order.indexOf(id), to = order.indexOf(beside);
    if (from < 0 || to < 0 || from === to) return order;
    const next = order.filter((other) => other !== id);
    next.splice(to, 0, id);
    if (list.current) flip.current = Flip.getState(list.current.children);
    setMoved(next);
    return next;
  };
  const commit = (order: string[]) => start(async () => {
    const result = await attempt(orderItems(section.id, order));
    if (!result.ok) toast(result.error, true);
    setMoved(null);
  });
  const step = (item: Item, by: number) => {
    const beside = shown[shown.indexOf(item) + by];
    if (beside) commit(reorder(item.id, beside.id, items.map((other) => other.id)));
  };
  const grab = (event: PointerEvent<HTMLElement>, id: string) => {
    if (busy || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id, order: items.map((item) => item.id) };
    event.currentTarget.closest("li")!.dataset.held = "true";
  };
  const slide = (event: PointerEvent) => {
    if (!drag.current) return;
    const edge = event.clientY < 90 ? -14 : event.clientY > innerHeight - 90 ? 14 : 0;
    if (edge) scrollBy({ top: edge, behavior: "instant" });
    if (event.timeStamp < settling.current) return;
    const over = document.elementsFromPoint(event.clientX, event.clientY).map((node) => node.closest<HTMLElement>("li[data-id]")).find((node) => node && node.dataset.id !== drag.current!.id && list.current?.contains(node));
    if (!over) return;
    settling.current = event.timeStamp + 240;
    drag.current.order = reorder(drag.current.id, over.dataset.id!, drag.current.order);
  };
  const release = () => {
    if (!drag.current) return;
    const { order } = drag.current;
    drag.current = null;
    list.current?.querySelectorAll<HTMLElement>("[data-held]").forEach((node) => delete node.dataset.held);
    if (order.some((id, i) => id !== everything[i]?.id)) commit(order);
  };

  const run = (work: ReturnType<typeof hideItem>, done: string) => start(async () => {
    const result = await attempt(work);
    toast(result.ok ? done : result.error, !result.ok);
  });
  const addPhotos = async (files: FileList | null) => {
    if (!files?.length || sending) return;
    const album = groups.find((option) => option.id === picked) ?? groups[0];
    if (!album) return toast("Add an album first.", true);
    let done = 0;
    const failed: string[] = [];
    for (const file of Array.from(files)) {
      setSending(`Uploading ${done + failed.length + 1} of ${files.length}…`);
      const sent = await sendPicture(file);
      const saved = sent.ok ? await attempt(saveItem(section.id, null, null, { src: sent.src, caption: album.name, area: album.id })) : sent;
      if (saved.ok) done += 1;
      else failed.push(saved.error);
    }
    setSending("");
    toast(failed.length ? `${done} added, ${failed.length} failed. ${failed[0]}` : `${done} ${done === 1 ? "photo" : "photos"} added. Click one to write its caption.`, Boolean(failed.length));
  };
  const add = () => setTarget({
    stamp: null,
    item: null,
  });

  return (
    <>
      <Head title={section.label} page={section.page}>
        {section.id === "photos" ? (
          <label className={styles.primary} aria-disabled={Boolean(sending) || undefined}>
            <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" disabled={Boolean(sending)} onChange={(event) => { void addPhotos(event.target.files); event.target.value = ""; }} />
            {sending || "Add photos"}
          </label>
        ) : !section.fixed && <button type="button" className={styles.primary} onClick={add}>Add {section.one}</button>}
      </Head>

      {(section.parent || everything.length > 12) && (
        <div className={styles.filters}>
          {section.parent && (
            <label>
              <span>{findSection(section.parent.section)!.one === "team" ? "Team" : "Album"}</span>
              <select value={picked} onChange={(event) => setGroup(event.target.value)}>
                {groups.map((option) => <option key={option.id} value={option.id}>{option.name} ({items.filter((item) => item[section.parent!.key] === option.id).length})</option>)}
                {strays.length > 0 && <option value="?">Not shown anywhere ({strays.length})</option>}
              </select>
            </label>
          )}
          {inGroup.length > 12 && <label><span>Find</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>}
        </div>
      )}

      {shown.length ? (
        <ul className={grid ? styles.tiles : styles.list} ref={list} data-busy={busy || undefined}>
          {shown.map((item, i) => {
            const row = status.get(item.id);
            const name = section.title(item) || section.one;
            const image = section.image ? String(item[section.image] ?? "") : "";
            const own = !originals.has(item.id);
            const edited = !own && Object.keys(row?.data ?? {}).length > 0;
            return (
              <li key={item.id} data-id={item.id} data-hidden={row?.hidden || undefined}>
                {!query && !section.fixed && (
                  <span className={styles.move}>
                    <span className={styles.grip} aria-hidden="true" onPointerDown={(event) => grab(event, item.id)} onPointerMove={slide} onPointerUp={release} onPointerCancel={release} />
                    <button type="button" aria-label={`Move ${name} earlier`} disabled={busy || i === 0} onClick={() => step(item, -1)}>{grid ? "←" : "↑"}</button>
                    <button type="button" aria-label={`Move ${name} later`} disabled={busy || i === shown.length - 1} onClick={() => step(item, 1)}>{grid ? "→" : "↓"}</button>
                  </span>
                )}
                <button type="button" className={styles.item} aria-label={`Edit ${name}`} onClick={() => setTarget({ item, stamp: row?.stamp ?? null })}>
                  {section.image && <span className={styles.thumb}>{image && <img src={image} alt="" loading="lazy" decoding="async" draggable={false} />}</span>}
                  <span className={styles.words}>
                    <strong>{name}</strong>
                    {section.note && <span>{section.note(item)}</span>}
                  </span>
                  {(row?.hidden || own || edited) && <em>{row?.hidden ? "Hidden" : own ? "Added" : "Edited"}</em>}
                </button>
                <span className={styles.acts}>
                  {!section.fixed && <button type="button" className={styles.plain} disabled={busy} aria-label={`${row?.hidden ? "Show" : "Hide"} ${name}`} onClick={() => run(hideItem(section.id, item.id, !row?.hidden), row?.hidden ? `${name} is on the website again` : `${name} is hidden`)}>{row?.hidden ? "Show" : "Hide"}</button>}
                  {own && <button type="button" className={styles.plain} disabled={busy} aria-label={`Delete ${name}`} onClick={async () => { if (await ask({ title: `Delete ${name}?`, text: "It leaves the website straight away. You can still undo this from the overview.", action: "Delete" })) run(removeItem(section.id, item.id), `${name} was deleted`); }}>Delete</button>}
                </span>
              </li>
            );
          })}
        </ul>
      ) : <p className={styles.empty}>{query ? "Nothing matches that search." : picked && section.id === "members" ? "Nobody here yet. The page shows “No info” cards until you add someone." : `No ${section.label.toLowerCase()} yet.`}</p>}

      {target && (
        <Editor key={target.item?.id ?? "new"} section={section} target={target}
          edited={Boolean(target.item && originals.has(target.item.id) && Object.keys(status.get(target.item.id)?.data ?? {}).length)}
          fields={fieldsFor(section, edits)} start={{ ...section.blank, ...(section.parent && picked !== "?" ? { [section.parent.key]: picked } : {}), ...target.item }}
          close={() => setTarget(null)} />
      )}
    </>
  );
}

function Editor({ section, target, fields, start: initial, edited, close }: {
  section: Section;
  target: Target;
  edited: boolean;
  fields: ReturnType<typeof fieldsFor>;
  start: Values;
  close: () => void;
}) {
  const { toast, ask } = useTools();
  const [values, setValues] = useState<Values>(initial);
  const [error, setError] = useState<{ field?: string; text: string } | null>(null);
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busy, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  const name = target.item ? section.title(target.item) || section.one : `New ${section.one}`;
  useLeaveGuard(dirty);

  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    if (!still()) gsap.from(node, { xPercent: 100, duration: 0.42, ease: "power4.out", clearProps: "transform" });
    return () => node.close();
  }, []);
  const leave = () => {
    if (still()) close();
    else gsap.to(dialog.current, { xPercent: 100, duration: 0.24, ease: "power2.in", onComplete: close });
  };
  const back = async () => {
    if (busy) return;
    if (!dirty || await ask({ title: "Close without saving?", text: "The changes you typed here have not been saved.", action: "Close", back: "Keep editing" })) leave();
  };
  const fail = (text: string, field?: string) => {
    setError({ field, text });
    requestAnimationFrame(() => dialog.current?.querySelector<HTMLElement>(`[data-field="${field}"]`)?.focus());
  };
  const save = () => start(async () => {
    const result = await attempt(saveItem(section.id, target.item?.id ?? null, target.stamp, Object.fromEntries(fields.map((field) => [field.key, values[field.key]]))));
    if (!result.ok) return fail(result.error, result.field);
    setDirty(false);
    toast(target.item ? "Saved. It is on the website now." : "Added to the website.");
    leave();
  });
  const reset = async () => {
    if (!await ask({ title: `Reset ${name}?`, text: "This brings back the built-in version. You can still undo this from the overview.", action: "Reset" })) return;
    start(async () => {
      const result = await attempt(removeItem(section.id, target.item!.id));
      if (!result.ok) return fail(result.error);
      setDirty(false);
      toast(`${name} is back to the built-in version`);
      leave();
    });
  };

  return (
    <dialog ref={dialog} className={styles.editor} aria-labelledby="panel-editor" onCancel={(event) => { event.preventDefault(); void back(); }}>
      <form noValidate onSubmit={(event) => { event.preventDefault(); if (!uploading) save(); }}>
        <header>
          <h2 id="panel-editor">{name}</h2>
          <button type="button" className={styles.plain} onClick={back}>Close</button>
        </header>
        <div className={styles.editorBody}>
          <Preview kind={section.id} values={values} />
          <Fields fields={fields} values={values} error={error} busy={setUploading} change={(key, value) => { setValues((old) => ({ ...old, [key]: value })); setDirty(true); if (!error?.field || error.field === key) setError(null); }} />
        </div>
        <footer>
          {error && <p className={styles.problem} role="alert">{error.text}</p>}
          <button className={styles.primary} disabled={busy || uploading}>{busy ? "Saving…" : uploading ? "Uploading…" : target.item ? "Save" : `Add ${section.one}`}</button>
          {edited && <button type="button" className={styles.plain} disabled={busy} onClick={reset}>Reset to built-in</button>}
        </footer>
      </form>
    </dialog>
  );
}
