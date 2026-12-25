import "server-only";
import { clientAddress } from "@/lib/clientAddress";
import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { sql } from "./db";
import { digest } from "./passwords";

export type Role = "owner" | "editor";
export type Admin = { id: string; name: string; email: string; role: Role };

export const PANEL_COOKIE = "yuvaan_panel";
const cookie = PANEL_COOKIE;
const days = 7;

export async function currentAdmin(): Promise<Admin | null> {
  const token = (await cookies()).get(cookie)?.value;
  return token ? adminFor(token) : null;
}

export async function adminFor(token: string): Promise<Admin | null> {
  const [admin] = await sql<Admin>(
    `select a.id, a.name, a.email, a.role from site_panel.sessions s
     join site_panel.admins a on a.id = s.admin_id where s.token = $1 and s.expires_at > now()`, [digest(token)]);
  return admin ?? null;
}

export async function startSession(adminId: string) {
  const token = randomBytes(32).toString("base64url");
  await sql("delete from site_panel.sessions where expires_at < now()");
  await sql("insert into site_panel.sessions (token, admin_id, expires_at) values ($1, $2, now() + make_interval(days => $3))", [digest(token), adminId, days]);
  (await cookies()).set(cookie, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: days * 86_400,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(cookie)?.value;
  if (token) await sql("delete from site_panel.sessions where token = $1", [digest(token)]);
  jar.delete(cookie);
}

export async function visitor() {
  const list = await headers();
  return clientAddress((name) => list.get(name), process.env);
}

export async function overLimit(key: string, limit: number, minutes: number) {
  const [{ count }] = await sql<{ count: number }>(
    `insert into site_panel.attempts as a (key, count, resets_at) values ($1, 1, now() + make_interval(mins => $2))
     on conflict (key) do update set
       count = case when a.resets_at < now() then 1 else a.count + 1 end,
       resets_at = case when a.resets_at < now() then excluded.resets_at else a.resets_at end
     returning count`, [digest(key), minutes]);
  return count > limit;
}

export const clearLimit = (key: string) => sql("delete from site_panel.attempts where key = $1", [digest(key)]);
