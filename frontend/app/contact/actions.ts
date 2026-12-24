"use server";

import { applyEdits } from "@/lib/content/edits";
import { isEmail } from "@/lib/content/fields";
import { TOPIC_LIST } from "@/lib/data/contact";
import { overLimit, visitor } from "@/lib/server/auth";
import { siteEdits } from "@/lib/server/content";
import { sql } from "@/lib/server/db";

type Result = { ok: true } | { ok: false; error: string };

export async function sendInquiry(id: string, draft: unknown): Promise<Result> {
  const input = (draft && typeof draft === "object" ? draft : {}) as Record<string, unknown>;
  const read = (key: string, max: number) => {
    const value = input[key];
    return typeof value === "string" && value.trim().length <= max ? value.replace(/\u0000/g, "").trim() : null;
  };
  const name = read("name", 100), email = read("email", 254), college = read("college", 200), message = read("message", 5000);
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) return { ok: false, error: "Reload the page and try again." };
  if (!name) return { ok: false, error: "Enter your name, up to 100 characters." };
  if (!email || !isEmail(email)) return { ok: false, error: "Enter a valid email address so the team can reply." };
  if (college === null) return { ok: false, error: "Shorten the college or organization name." };
  if (!message) return { ok: false, error: "Write a message of up to 5,000 characters." };
  try {
    const topics = applyEdits(TOPIC_LIST, (await siteEdits()).topics);
    const topic = (topics.find((item) => item.id === input.category) ?? topics.at(-1) ?? TOPIC_LIST.at(-1)!).label;
    if (await overLimit(`inquiry:${await visitor()}`, 8, 10)) return { ok: false, error: "That is a lot of messages at once. Please wait ten minutes and try again." };
    await sql(
      `insert into site_panel.messages (id, name, email, college, topic, body) values ($1, $2, $3, $4, $5, $6) on conflict (id) do nothing`,
      [id, name, email, college, topic, message]);
    return { ok: true };
  } catch (error) {
    console.error("Inquiry was not saved:", error instanceof Error ? error.message : error);
    return { ok: false, error: "The contact form is not available right now, so your message was not sent." };
  }
}
