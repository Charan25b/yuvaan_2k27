import "server-only";
import type { Pool } from "pg";

export type Row = Record<string, unknown>;
type Query = <T extends Row = Row>(text: string, values?: unknown[]) => Promise<T[]>;

const tables = [
  `create schema if not exists site_panel`,
  `create table if not exists site_panel.entries (
    collection text not null, id text not null, data jsonb, hidden boolean not null default false,
    created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by text,
    primary key (collection, id))`,
  `create table if not exists site_panel.changes (
    id bigint generated always as identity primary key, collection text not null, entry text not null,
    label text not null, action text not null, before jsonb, after jsonb, actor text not null,
    created_at timestamptz not null default now())`,
  `create table if not exists site_panel.admins (
    id text primary key, name text not null, email text not null unique, password text not null,
    role text not null, created_at timestamptz not null default now())`,
  `create table if not exists site_panel.sessions (
    token text primary key, admin_id text not null references site_panel.admins(id) on delete cascade,
    expires_at timestamptz not null)`,
  `create table if not exists site_panel.attempts (
    key text primary key, count integer not null, resets_at timestamptz not null)`,
  `create table if not exists site_panel.messages (
    id text primary key, name text not null, email text not null, college text not null, topic text not null,
    body text not null, status text not null default 'new', created_at timestamptz not null default now())`,
  `create table if not exists site_panel.media (
    id text primary key, mime text not null, bytes bytea not null, width integer not null, height integer not null,
    name text not null, created_at timestamptz not null default now())`,
];

const store = globalThis as typeof globalThis & { yuvaanPanelDb?: Promise<Query> };

export const hasDatabase = () =>
  Boolean(process.env.SITE_DATABASE_URL || process.env.SITE_LOCAL_DATA || process.env.NODE_ENV !== "production");

async function connect(): Promise<Query> {
  const url = process.env.SITE_DATABASE_URL;
  let query: Query;
  if (url) {
    const { Pool: PgPool } = await import("pg");
    const local = /@(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(url);
    const pool: Pool = new PgPool({ connectionString: url, ssl: local || /[?&]sslmode=/.test(url) ? undefined : { rejectUnauthorized: false }, max: 3, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 8_000 });
    pool.on("error", (error) => console.error("Panel database connection lost:", error.message));
    query = async <T extends Row>(text: string, values?: unknown[]) => (await pool.query(text, values)).rows as T[];
  } else {
    const name = "@electric-sql/pglite";
    const { PGlite } = await import(/* turbopackIgnore: true */ name) as typeof import("@electric-sql/pglite");
    const { mkdir } = await import("node:fs/promises");
    const folder = process.env.SITE_LOCAL_DATA || ".data/site-panel";
    await mkdir(folder, { recursive: true });
    const local = await PGlite.create(folder);
    query = async <T extends Row>(text: string, values?: unknown[]) => (await local.query<T>(text, values)).rows;
  }
  for (let round = 0; ; round += 1) {
    const [{ ready }] = await query<{ ready: string | null }>("select to_regclass('site_panel.media')::text as ready");
    if (ready) return query;
    try {
      for (const statement of tables) await query(statement);
      return query;
    } catch (error) {
      if (round === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }
}

export const sql: Query = async (text, values) => {
  if (!hasDatabase()) throw new Error("SITE_DATABASE_URL is not set.");
  store.yuvaanPanelDb ??= connect();
  try {
    return await (await store.yuvaanPanelDb)(text, values);
  } catch (error) {
    if (!(error as { severity?: string }).severity) store.yuvaanPanelDb = undefined;
    throw error;
  }
};
