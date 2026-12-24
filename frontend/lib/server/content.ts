import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { toEdits, type EntryRow, type SiteEdits } from "@/lib/content/edits";
import { hasDatabase, sql } from "./db";

export const CONTENT_TAG = "site-content";

const memory = globalThis as typeof globalThis & { yuvaanLastEdits?: SiteEdits };

export const readEntries = () => sql<EntryRow>(
  "select collection, id, data, hidden, updated_at::text as stamp from site_panel.entries order by created_at, id");

export async function siteEdits(): Promise<SiteEdits> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife({ stale: 300, revalidate: 60, expire: 31_536_000 });
  if (!hasDatabase()) return {};
  try {
    return (memory.yuvaanLastEdits = toEdits(await readEntries()));
  } catch (error) {
    console.error("Panel edits are unavailable:", error instanceof Error ? error.message : error);
    if (memory.yuvaanLastEdits) return memory.yuvaanLastEdits;
    if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD || process.env.NODE_ENV !== "production") return {};
    throw error;
  }
}
