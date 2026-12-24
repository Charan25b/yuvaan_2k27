import { prisma } from "../../lib/prisma.js";
import { registerForEvent } from "../event-registrations/event-registrations.service.js";
import type { SiteEvent } from "./site.schemas.js";

const CATEGORY = "website-events";
const PREFIX = "site-";
const DAYS = { 1: "2027-03-20", 2: "2027-03-21" } as const;
const at = (date: string, time: string) => new Date(`${date}T${time}:00+05:30`);

export async function registerForSiteEvent(userId: string, event: SiteEvent) {
  const category = await prisma.eventCategory.upsert({
    where: { slug: CATEGORY },
    create: { slug: CATEGORY, name: "Website events" },
    update: {},
    select: { id: true },
  });
  const details = {
    title: event.title,
    description: event.description,
    venue: event.venue ?? null,
    festivalDay: event.day ?? null,
    startTime: at(DAYS[event.day ?? 1], "09:00"),
    endTime: at(DAYS[event.day ?? 2], "23:59"),
  };
  const slug = PREFIX + event.slug;
  const saved = await prisma.event.upsert({
    where: { slug },
    create: { slug, categoryId: category.id, status: "PUBLISHED", ...details },
    update: details,
    select: { id: true },
  });
  const registration = await registerForEvent(userId, saved.id);
  return { slug: event.slug, title: event.title, at: registration.registeredAt };
}

const siteEvents = { event: { slug: { startsWith: PREFIX } } };

export async function mySiteRegistrations(userId: string) {
  const rows = await prisma.eventRegistration.findMany({
    where: { userId, ...siteEvents },
    orderBy: { registeredAt: "desc" },
    select: { registeredAt: true, event: { select: { slug: true, title: true } } },
  });
  return rows.map(({ registeredAt, event }) => ({ slug: event.slug.slice(PREFIX.length), title: event.title, at: registeredAt }));
}

export async function allSiteRegistrations() {
  const rows = await prisma.eventRegistration.findMany({
    where: siteEvents,
    orderBy: { registeredAt: "desc" },
    take: 5000,
    select: { id: true, registeredAt: true, user: { select: { name: true, email: true } }, event: { select: { slug: true, title: true } } },
  });
  return rows.map(({ id, registeredAt, user, event }) => ({
    id, name: user.name, email: user.email, slug: event.slug.slice(PREFIX.length), event: event.title, at: registeredAt,
  }));
}
