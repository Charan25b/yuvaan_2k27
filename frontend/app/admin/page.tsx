import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import type { EntryRow } from "@/lib/content/edits";
import { currentAdmin, type Role } from "@/lib/server/auth";
import { readEntries } from "@/lib/server/content";
import { hasDatabase, sql } from "@/lib/server/db";
import styles from "./admin.module.css";
import { Notice, SetUp, SignIn } from "./Gate";
import { Panel } from "./Panel";

export const metadata: Metadata = { title: "Yuvaan panel", description: "Staff only", robots: { index: false, follow: false } };

export type Message = { id: string; name: string; email: string; college: string; topic: string; body: string; status: string; at: string };
export type Change = { id: string; collection: string; label: string; action: string; actor: string; at: string };
export type Staff = { id: string; name: string; email: string; role: Role };
export type PanelData = { rows: EntryRow[]; messages: Message[]; unread: number; changes: Change[]; staff: Staff[] };

const iso = (column: string) => `to_char(${column} at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as at`;

async function load() {
  if (!hasDatabase()) return "missing" as const;
  try {
    const admin = await currentAdmin();
    if (!admin) return (await sql("select 1 from site_panel.admins limit 1")).length ? "signin" as const : "setup" as const;
    const [rows, messages, [{ unread }], changes, staff] = await Promise.all([
      readEntries(),
      sql<Message>(`select id, name, email, college, topic, body, status, ${iso("created_at")} from site_panel.messages order by created_at desc limit 500`),
      sql<{ unread: number }>("select count(*)::int as unread from site_panel.messages where status = 'new'"),
      sql<Change>(`select id::text, collection, label, action, actor, ${iso("created_at")} from site_panel.changes order by id desc limit 60`),
      admin.role === "owner" ? sql<Staff>("select id, name, email, role from site_panel.admins order by created_at") : [],
    ]);
    return { admin, data: { rows, messages, unread, changes, staff } };
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("Panel could not load:", error);
    return "down" as const;
  }
}

async function Door() {
  await connection();
  const state = await load();
  if (state === "missing") return <Notice title="Connect a database first">Set SITE_DATABASE_URL and ADMIN_SETUP_CODE for this site, then deploy it again. The website keeps showing its built-in content until then.</Notice>;
  if (state === "down") return <Notice title="The database is not responding">The website is still up. Reload this page in a minute.</Notice>;
  if (state === "signin") return <SignIn />;
  if (state === "setup") return <SetUp needsCode={process.env.NODE_ENV === "production" || Boolean(process.env.ADMIN_SETUP_CODE)} />;
  return <Panel admin={state.admin} data={state.data} />;
}

export default function AdminPage() {
  return (
    <div className={styles.root}>
      <Suspense fallback={<p className={styles.loading} role="status">Opening the panel…</p>}>
        <Door />
      </Suspense>
    </div>
  );
}
