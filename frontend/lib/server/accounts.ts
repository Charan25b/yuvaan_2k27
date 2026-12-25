import "server-only";
import { applyEdits } from "@/lib/content/edits";
import { EVENTS_DATA } from "@/lib/data/festivalData";
import { takesRegistrations, toBackendEvent, type Entrant } from "@/lib/registration";
import { visitor } from "./auth";
import { siteEdits } from "./content";

const routes: Record<string, string> = {
  "health": "GET",
  "auth/me": "GET",
  "auth/csrf-token": "GET",
  "auth/login": "POST",
  "auth/logout": "POST",
  "auth/register": "POST",
  "auth/verify-email": "POST",
  "auth/resend-verification": "POST",
  "auth/forgot-password": "POST",
  "auth/reset-password": "POST",
  "site/registrations": "POST",
  "site/registrations/mine": "GET",
};

const reply = (status: number, code: string, message: string) =>
  Response.json({ success: false, error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });

const backend = () => process.env.BACKEND_URL || (process.env.NODE_ENV === "production" ? "" : "http://127.0.0.1:8080");

async function openEvent(body: string | undefined) {
  let slug: unknown;
  try { slug = JSON.parse(body ?? "").slug; } catch {}
  const event = applyEdits(EVENTS_DATA, (await siteEdits()).events).find((item) => item.slug === slug);
  return event && takesRegistrations(event) ? JSON.stringify(toBackendEvent(event)) : null;
}

export async function allRegistrations(): Promise<Entrant[] | null> {
  const base = backend();
  if (!base) return null;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (process.env.SITE_PROXY_SECRET) headers["X-Yuvaan-Proxy"] = process.env.SITE_PROXY_SECRET;
  try {
    const answer = await fetch(new URL("/api/v1/site/registrations", base), { headers, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(55_000) });
    return answer.ok ? (await answer.json()).data.items : null;
  } catch (error) {
    console.error("Registrations could not be read:", error instanceof Error ? error.message : error);
    return null;
  }
}

export async function forwardToAccounts(request: Request, path: string) {
  if (!Object.hasOwn(routes, path) || routes[path] !== request.method) return reply(404, "NOT_FOUND", "The requested resource was not found.");
  const base = backend();
  if (!base) return reply(503, "ACCOUNTS_CLOSED", "Accounts are not open yet. Please check back soon.");

  let body = request.method === "POST" ? await request.text() : undefined;
  if (body && body.length > 8_000) return reply(413, "TOO_LARGE", "That is too long to send.");
  if (path === "site/registrations") {
    const event = await openEvent(body);
    if (!event) return reply(409, "REGISTRATION_CLOSED", "Registration is not open for this event.");
    body = event;
  }
  const headers = new Headers({ Accept: "application/json", "X-Yuvaan-Visitor": await visitor() });
  if (process.env.SITE_PROXY_SECRET) headers.set("X-Yuvaan-Proxy", process.env.SITE_PROXY_SECRET);
  if (body !== undefined) headers.set("Content-Type", "application/json");
  for (const name of ["origin", "x-csrf-token"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const session = request.headers.get("cookie")?.split(/;\s*/).find((part) => part.startsWith("yuvaan.sid="));
  if (session) headers.set("Cookie", session);

  try {
    const answer = await fetch(new URL(`/api/v1/${path}`, base), {
      method: request.method, headers, body, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(55_000),
    });
    const passed = new Headers({ "Content-Type": "application/json", "Cache-Control": "no-store" });
    for (const value of answer.headers.getSetCookie()) passed.append("Set-Cookie", value);
    const text = await answer.text();
    if (!answer.headers.get("content-type")?.includes("json")) return reply(502, "ACCOUNTS_UNAVAILABLE", "Accounts are not available right now. Please try again in a minute.");
    return new Response(text, { status: answer.status, headers: passed });
  } catch (error) {
    console.error("Accounts service did not answer:", error instanceof Error ? error.message : error);
    return reply(502, "ACCOUNTS_UNAVAILABLE", "Accounts are not available right now. Please try again in a minute.");
  }
}
