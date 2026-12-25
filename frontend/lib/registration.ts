import type { EventItem } from "./data/festivalData";

export type Registration = { slug: string; title: string; at: string };
export type Entrant = { id: string; name: string; email: string; slug: string; event: string; at: string };

export const takesRegistrations = (event: Pick<EventItem, "registrationStatus">) =>
  event.registrationStatus === "Open" || event.registrationStatus === "Closing Soon";

export function toBackendEvent(event: EventItem) {
  const day = event.day === "Day 1" ? 1 : event.day === "Day 2" ? 2 : undefined;
  return { slug: event.slug, title: event.title, description: event.shortDescription, venue: event.venue || undefined, day };
}

const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;

export const toCsv = (rows: Entrant[]) =>
  [["Event", "Name", "Email", "Registered at"], ...rows.map((row) => [row.event, row.name, row.email, row.at])]
    .map((row) => row.map(cell).join(",")).join("\r\n");
