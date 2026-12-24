import { useSyncExternalStore } from "react";

const KEY = "yuvaan_member";
const EVENT = "yuvaan-member";

export type Member = { id: string; name: string; email: string };
type Answer<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

export async function callAccounts<T = { message?: string }>(path: string, body?: unknown, headers: Record<string, string> = {}): Promise<Answer<T>> {
  try {
    const response = await fetch(`/api/v1/${path}`, body === undefined
      ? { headers, cache: "no-store" }
      : { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
    const answer = await response.json();
    if (response.ok) return { ok: true, data: answer.data ?? answer };
    const detail = answer.error?.details?.[0]?.message;
    return { ok: false, status: response.status, error: detail ?? answer.error?.message ?? answer.message ?? "Something went wrong. Please try again." };
  } catch {
    return { ok: false, status: 0, error: "Could not reach the site. Check your connection and try again." };
  }
}

export function rememberMember(name: string | null) {
  try {
    if (name) localStorage.setItem(KEY, name);
    else localStorage.removeItem(KEY);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(update: () => void) {
  window.addEventListener(EVENT, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(EVENT, update);
    window.removeEventListener("storage", update);
  };
}

function read() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

export const useMemberName = () => useSyncExternalStore(subscribe, read, () => null);

export async function sendSigned<T = { message?: string }>(path: string, body: unknown): Promise<Answer<T>> {
  const token = await callAccounts<{ csrfToken: string }>("auth/csrf-token");
  return token.ok ? callAccounts<T>(path, body, { "X-CSRF-Token": token.data.csrfToken }) : token;
}

export async function logOut() {
  const answer = await sendSigned("auth/logout", {});
  if (answer.ok) rememberMember(null);
  return answer;
}
