"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import type { EventItem } from "@/lib/data/festivalData";
import { OpenComicBookModal } from "./OpenComicBookModal";

// Keep the selected issue shareable without navigating away or resetting scroll.
export function selectEventBook(slug: string | null) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set("event", slug);
  else url.searchParams.delete("event");
  window.history.replaceState(null, "", url);
}

function SelectedBook({ events }: { events: EventItem[] }) {
  const slug = useSearchParams().get("event");
  const index = events.findIndex((event) => event.slug === slug);
  if (index < 0) return null;
  return (
    <OpenComicBookModal key={slug} event={events[index]} issueNumber={index + 1}
      onClose={() => selectEventBook(null)} />
  );
}

export function EventBook({ events }: { events: EventItem[] }) {
  return <Suspense fallback={null}><SelectedBook events={events} /></Suspense>;
}
