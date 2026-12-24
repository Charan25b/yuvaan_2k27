"use server";

import { randomBytes } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { ABOUT_COPY } from "@/lib/content/aboutCopy";
import { ABOUT, applyEdits, ORDER, PAGES, toEdits, type SiteEdits, type Values } from "@/lib/content/edits";
import { cleanFields, isEmail } from "@/lib/content/fields";
import { clearLimit, currentAdmin, endSession, overLimit, startSession, visitor, type Admin } from "@/lib/server/auth";
import type { Entrant } from "@/lib/registration";
import { allRegistrations } from "@/lib/server/accounts";
import { CONTENT_TAG, readEntries } from "@/lib/server/content";
import { sql } from "@/lib/server/db";
import { checkPassword, hashPassword, sameSecret } from "@/lib/server/passwords";
import { fieldsFor, findSection, longest, PAGE_SECTIONS, type Section } from "./sections";

export type Result<T = unknown> = ({ ok: true } & T) | { ok: false; error: string; field?: string };

class Refusal extends Error {
  constructor(message: string, readonly field?: string) {
    super(message);
  }
}

async function guarded<T extends object>(work: (admin: Admin) => Promise<T>, owner = false): Promise<Result<T>> {
  try {
    const admin = await currentAdmin();
    if (!admin) return { ok: false, error: "You have been signed out. Sign in again in another tab, then retry." };
    if (owner && admin.role !== "owner") return { ok: false, error: "Only an owner can do this." };
    return { ok: true, ...(await work(admin)) };
  } catch (error) {
    if (error instanceof Refusal) return { ok: false, error: error.message, field: error.field };
    console.error("Panel action failed:", error);
    return { ok: false, error: "This could not be saved because the database did not respond. Try again." };
  }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a || "") === JSON.stringify(b || "") || (Array.isArray(a) && !a.length && !b) || (Array.isArray(b) && !b.length && !a);
const changed = (values: Values, defaults: Values) => Object.fromEntries(Object.entries(values).filter(([key, value]) => !same(value, defaults[key])));
const string = (value: unknown, max: number) => (typeof value === "string" && value.length <= max ? value : "");

type State = { data: unknown; hidden: boolean } | null;

async function write(admin: Admin, change: { collection: string; id: string; label: string; action: string; next: State; stamp?: string | null }) {
  const { collection, id, label, action, next, stamp } = change;
  const [row] = await sql<{ data: unknown; hidden: boolean; stamp: string }>(
    "select data, hidden, updated_at::text as stamp from site_panel.entries where collection = $1 and id = $2", [collection, id]);
  if (stamp !== undefined && (row?.stamp ?? null) !== stamp) throw new Refusal("Someone else changed this while you were editing. Close it and open it again to see their version.");
  const before: State = row ? { data: row.data, hidden: row.hidden } : null;
  if (!row && !next) return;
  const saved = next
    ? await sql(
      `insert into site_panel.entries (collection, id, data, hidden, updated_at, updated_by) values ($1, $2, $3::jsonb, $4, clock_timestamp(), $5)
       on conflict (collection, id) do update set data = excluded.data, hidden = excluded.hidden, updated_at = excluded.updated_at, updated_by = excluded.updated_by
       where entries.updated_at::text = $6 returning id`,
      [collection, id, next.data === null ? null : JSON.stringify(next.data), next.hidden, admin.name, row?.stamp ?? ""])
    : await sql("delete from site_panel.entries where collection = $1 and id = $2 and updated_at::text = $3 returning id", [collection, id, row.stamp]);
  if (!saved.length) throw new Refusal("Someone else changed this at the same moment. Close it and open it again.");
  await sql(
    "insert into site_panel.changes (collection, entry, label, action, before, after, actor) values ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7)",
    [collection, id, label, action, before && JSON.stringify(before), next && JSON.stringify(next), admin.name]);
  await sql("delete from site_panel.changes where id <= (select max(id) from site_panel.changes) - 1000");
  updateTag(CONTENT_TAG);
}

function sectionOf(id: string): Section {
  const section = findSection(id);
  if (!section) throw new Refusal("That section does not exist.");
  return section;
}

async function current() {
  const rows = await readEntries();
  return { rows, edits: toEdits(rows) };
}

async function checkPictures(section: Section, values: Values, original: Values | undefined, stored: Values | undefined) {
  for (const field of section.fields) {
    const src = values[field.key];
    if (field.kind !== "image" || !src || src === original?.[field.key] || src === stored?.[field.key]) continue;
    const id = String(src).startsWith("/media/") ? String(src).slice(7) : "";
    const [file] = await sql<{ width: number; height: number }>("select width, height from site_panel.media where id = $1", [id]);
    if (!file) throw new Refusal("Upload the picture again.", field.key);
    if (section.sized) Object.assign(values, file);
  }
  if (section.sized && !("width" in values)) {
    const from = values.src === original?.src ? original : stored;
    Object.assign(values, { width: from?.width, height: from?.height });
  }
}

const slugOf = (value: string) => value.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "item";

export async function saveItem(sectionId: string, itemId: string | null, stamp: string | null, input: Values): Promise<Result<{ id: string }>> {
  return guarded(async (admin) => {
    const section = sectionOf(sectionId);
    const { rows, edits } = await current();
    const row = itemId ? rows.find((entry) => entry.collection === section.id && entry.id === itemId) : undefined;
    const original = section.defaults.find((item) => item.id === itemId);
    if (itemId && !original && !row) throw new Refusal("This was removed by someone else.");
    if (!itemId && section.fixed) throw new Refusal("New entries cannot be added here.");
    const cleaned = cleanFields(fieldsFor(section, edits), input);
    if (!cleaned.ok) throw new Refusal(cleaned.error, cleaned.field);
    const stored = row?.data as Values | undefined;
    await checkPictures(section, cleaned.values, original, stored);
    const id = itemId ?? `${slugOf(section.title({ ...cleaned.values, id: "" }))}-${randomBytes(3).toString("hex")}`;
    if (section.id === "events" && !original) cleaned.values.slug = stored?.slug ?? id;
    const data = original ? changed(cleaned.values, original) : cleaned.values;
    const hidden = row?.hidden ?? false;
    const next = original && !hidden && !Object.keys(data).length ? null : { data, hidden };
    await write(admin, { collection: section.id, id, label: section.title({ ...cleaned.values, id }) || section.one, action: itemId ? "edited" : "added", next, stamp });
    return { id };
  });
}

function visibleCount(section: Section, edits: SiteEdits) {
  return applyEdits(section.defaults, edits[section.id]).length;
}

export async function hideItem(sectionId: string, itemId: string, hidden: boolean): Promise<Result> {
  return guarded(async (admin) => {
    const section = sectionOf(sectionId);
    const { rows, edits } = await current();
    const row = rows.find((entry) => entry.collection === section.id && entry.id === itemId);
    const original = section.defaults.find((item) => item.id === itemId);
    if ((!row && !original) || section.fixed) throw new Refusal("This cannot be hidden.");
    if (hidden && !row?.hidden && visibleCount(section, edits) <= (section.keep ?? 0)) throw new Refusal(`The page needs at least ${section.keep} visible.`);
    const data = (row?.data ?? null) as Values | null;
    const next = !hidden && original && !Object.keys(data ?? {}).length ? null : { data, hidden };
    await write(admin, { collection: section.id, id: itemId, label: section.title({ ...original, ...data, id: itemId }), action: hidden ? "hidden" : "shown again", next });
    return {};
  });
}

export async function removeItem(sectionId: string, itemId: string): Promise<Result> {
  return guarded(async (admin) => {
    const section = sectionOf(sectionId);
    const { rows, edits } = await current();
    const row = rows.find((entry) => entry.collection === section.id && entry.id === itemId);
    const original = section.defaults.find((item) => item.id === itemId);
    if (!row) return {};
    if (!original && !row.hidden && visibleCount(section, edits) <= (section.keep ?? 0)) throw new Refusal(`The page needs at least ${section.keep} visible.`);
    const label = section.title({ ...original, ...(row.data as Values), id: itemId });
    await write(admin, { collection: section.id, id: itemId, label, action: original ? "reset" : "deleted", next: null });
    return {};
  });
}

export async function orderItems(sectionId: string, ids: string[]): Promise<Result> {
  return guarded(async (admin) => {
    const section = sectionOf(sectionId);
    const { rows } = await current();
    const known = new Set([...section.defaults.map((item) => item.id), ...rows.filter((row) => row.collection === section.id).map((row) => row.id)]);
    const order = [...new Set(Array.isArray(ids) ? ids : [])].filter((id) => known.has(id));
    const natural = [...known];
    const untouched = order.length === natural.length && order.every((id, i) => id === natural[i]);
    await write(admin, { collection: ORDER, id: section.id, label: section.label, action: "reordered", next: untouched ? null : { data: order, hidden: false } });
    return {};
  });
}

export async function saveWords(kind: "pages" | "about", id: string, stamp: string | null, input: Values): Promise<Result> {
  return guarded(async (admin) => {
    let data: Values, label: string;
    if (kind === PAGES) {
      const page = PAGE_SECTIONS.find((item) => item.id === id);
      if (!page) throw new Refusal("That page does not exist.");
      const cleaned = cleanFields(page.fields, input);
      if (!cleaned.ok) throw new Refusal(cleaned.error, cleaned.field);
      data = changed(cleaned.values, page.defaults);
      label = page.label;
    } else {
      const strings = Object.hasOwn(ABOUT_COPY, id) ? ABOUT_COPY[id] : null;
      if (kind !== ABOUT || !strings) throw new Refusal("That page does not exist.");
      data = {};
      for (const original of strings) {
        const value = string(input?.[original], 4000).replace(/\s+/g, " ").trim();
        if (value.length > longest(original)) throw new Refusal(`Keep this to ${longest(original)} characters so it still fits.`, original);
        if (value && value !== original) data[original] = value;
      }
      label = "About";
    }
    await write(admin, { collection: kind, id, label, action: "edited", next: Object.keys(data).length ? { data, hidden: false } : null, stamp });
    return {};
  });
}

export async function undoChange(changeId: string): Promise<Result> {
  return guarded(async (admin) => {
    const [change] = await sql<{ collection: string; entry: string; label: string; before: State; fresh: boolean; stamp: string | null }>(
      `select c.collection, c.entry, c.label, c.before, e.updated_at::text as stamp,
         (case when e.id is null then null else jsonb_build_object('data', e.data, 'hidden', e.hidden) end) is not distinct from c.after as fresh
       from site_panel.changes c left join site_panel.entries e on e.collection = c.collection and e.id = c.entry where c.id = $1`, [String(changeId)]);
    if (!change) throw new Refusal("That change is no longer in the list.");
    if (!change.fresh) throw new Refusal(`${change.label} was changed again after this. Undo the newer change first.`);
    const section = findSection(change.collection);
    if (section?.keep && (!change.before || change.before.hidden) && !section.defaults.some((item) => item.id === change.entry)) {
      const { edits } = await current();
      if (visibleCount(section, edits) <= section.keep) throw new Refusal(`The page needs at least ${section.keep} visible.`);
    }
    await write(admin, { collection: change.collection, id: change.entry, label: change.label, action: "undone", next: change.before, stamp: change.stamp });
    return {};
  });
}

const kinds = [
  { mime: "image/webp", ext: "webp", test: (bytes: Buffer) => bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP" },
  { mime: "image/jpeg", ext: "jpg", test: (bytes: Buffer) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  { mime: "image/png", ext: "png", test: (bytes: Buffer) => bytes.toString("hex", 0, 8) === "89504e470d0a1a0a" },
];

export async function uploadImage(form: FormData): Promise<Result<{ src: string }>> {
  return guarded(async () => {
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || file.size > 4_194_304) throw new Refusal("Use a picture smaller than 4 MB.");
    const bytes = Buffer.from(await file.arrayBuffer());
    const kind = kinds.find((item) => item.test(bytes));
    const [width, height] = ["width", "height"].map((key) => Number(form.get(key)));
    if (!kind || ![width, height].every((side) => Number.isInteger(side) && side > 0 && side <= 4000)) throw new Refusal("Use a JPG, PNG or WebP picture.");
    const id = `${randomBytes(12).toString("base64url")}.${kind.ext}`;
    await sql("insert into site_panel.media (id, mime, bytes, width, height, name) values ($1, $2, $3, $4, $5, $6)", [id, kind.mime, bytes, width, height, file.name.slice(0, 200)]);
    return { src: `/media/${id}` };
  });
}

export async function loadRegistrations(): Promise<Result<{ entrants: Entrant[] }>> {
  return guarded(async () => {
    const entrants = await allRegistrations();
    if (!entrants) throw new Refusal("The accounts service is not answering, so registrations cannot be shown right now.");
    return { entrants };
  });
}

export async function markMessage(id: string, status: string): Promise<Result> {
  return guarded(async () => {
    if (!["new", "read", "done"].includes(status)) throw new Refusal("Unknown status.");
    await sql("update site_panel.messages set status = $2 where id = $1", [String(id), status]);
    refresh();
    return {};
  });
}

export async function deleteMessage(id: string): Promise<Result> {
  return guarded(async () => {
    await sql("delete from site_panel.messages where id = $1", [String(id)]);
    refresh();
    return {};
  });
}

function readPassword(value: unknown) {
  if (typeof value !== "string" || value.length < 10 || value.length > 200) throw new Refusal("Use a password of at least 10 characters.", "password");
  return value;
}

function readPerson(form: FormData) {
  const name = string(form.get("name"), 80).trim();
  const email = string(form.get("email"), 254).trim().toLowerCase();
  if (!name) throw new Refusal("Enter a name.", "name");
  if (!isEmail(email)) throw new Refusal("Enter a valid email address.", "email");
  return { name, email, password: readPassword(form.get("password")) };
}

async function open(work: () => Promise<void>): Promise<Result> {
  try {
    await work();
    refresh();
    return { ok: true };
  } catch (error) {
    if (error instanceof Refusal) return { ok: false, error: error.message, field: error.field };
    console.error("Panel sign-in failed:", error);
    return { ok: false, error: "The database did not respond. Try again in a moment." };
  }
}

const decoy = hashPassword(randomBytes(16).toString("hex"));

export async function signIn(_state: Result | null, form: FormData): Promise<Result> {
  return open(async () => {
    const email = string(form.get("email"), 254).trim().toLowerCase();
    const password = string(form.get("password"), 200);
    const ip = await visitor();
    const personal = `signin:${ip}:${email}`;
    if (await overLimit(`signin:${ip}`, 40, 15) || await overLimit(personal, 8, 15)) throw new Refusal("Too many attempts. Wait 15 minutes and try again.");
    const [admin] = await sql<{ id: string; password: string }>("select id, password from site_panel.admins where email = $1", [email]);
    const right = await checkPassword(password, admin?.password ?? await decoy);
    if (!admin || !right) throw new Refusal("That email and password do not match.");
    await clearLimit(personal);
    await startSession(admin.id);
  });
}

export async function createOwner(_state: Result | null, form: FormData): Promise<Result> {
  return open(async () => {
    const expected = process.env.ADMIN_SETUP_CODE;
    if (process.env.NODE_ENV === "production" || expected) {
      if (await overLimit(`setup:${await visitor()}`, 10, 15)) throw new Refusal("Too many attempts. Wait 15 minutes and try again.");
      if (!expected || !sameSecret(string(form.get("code"), 200), expected)) throw new Refusal("That setup code is not right.", "code");
    }
    const { name, email, password } = readPerson(form);
    const id = randomBytes(12).toString("base64url");
    const made = await sql(
      `insert into site_panel.admins (id, name, email, password, role)
       select $1, $2, $3, $4, 'owner' where not exists (select 1 from site_panel.admins) returning id`, [id, name, email, await hashPassword(password)]);
    if (!made.length) throw new Refusal("An owner already exists. Reload the page and sign in.");
    await startSession(id);
  });
}

export async function signOut(): Promise<Result> {
  return open(endSession);
}

export async function addStaff(_state: Result | null, form: FormData): Promise<Result> {
  return guarded(async () => {
    const { name, email, password } = readPerson(form);
    const role = form.get("role") === "owner" ? "owner" : "editor";
    const made = await sql(
      "insert into site_panel.admins (id, name, email, password, role) values ($1, $2, $3, $4, $5) on conflict (email) do nothing returning id",
      [randomBytes(12).toString("base64url"), name, email, await hashPassword(password), role]);
    if (!made.length) throw new Refusal("Someone already has an account with that email.", "email");
    refresh();
    return {};
  }, true);
}

export async function removeStaff(id: string): Promise<Result> {
  return guarded(async (admin) => {
    if (id === admin.id) throw new Refusal("You cannot remove your own account.");
    await sql("delete from site_panel.admins where id = $1", [String(id)]);
    refresh();
    return {};
  }, true);
}

export async function setStaffPassword(id: string, password: string): Promise<Result> {
  return guarded(async () => {
    const hash = await hashPassword(readPassword(password));
    await sql("update site_panel.admins set password = $2 where id = $1", [String(id), hash]);
    await sql("delete from site_panel.sessions where admin_id = $1", [String(id)]);
    return {};
  }, true);
}

export async function changePassword(_state: Result | null, form: FormData): Promise<Result> {
  return guarded(async (admin) => {
    if (await overLimit(`password:${admin.id}`, 8, 15)) throw new Refusal("Too many attempts. Wait 15 minutes and try again.");
    const [row] = await sql<{ password: string }>("select password from site_panel.admins where id = $1", [admin.id]);
    if (!await checkPassword(string(form.get("current"), 200), row.password)) throw new Refusal("Your current password is not right.", "current");
    const hash = await hashPassword(readPassword(form.get("password")));
    await sql("update site_panel.admins set password = $2 where id = $1", [admin.id, hash]);
    await sql("delete from site_panel.sessions where admin_id = $1", [admin.id]);
    await startSession(admin.id);
    return {};
  });
}
