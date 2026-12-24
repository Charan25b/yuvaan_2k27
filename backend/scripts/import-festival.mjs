import 'dotenv/config';
import { prisma } from '../src/lib/prisma.ts';
import { readFixture } from './read-fixture.mjs';

const shared = name => readFixture('lib/data/festivalData.ts', name);
const page = (route, name) => readFixture('lib/data/' + route + '.ts', name);
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
const dayMs = 86_400_000;

// Day labels in the fixtures do not establish an official calendar date.
const firstDay = process.env.FESTIVAL_DAY_ONE;
const midnight = Date.parse(firstDay + 'T00:00:00+05:30');
if (!/^\d{4}-\d{2}-\d{2}$/.test(firstDay ?? '') || !Number.isFinite(midnight) ||
    new Date(midnight + 19_800_000).toISOString().slice(0, 10) !== firstDay) {
  throw new Error('Set FESTIVAL_DAY_ONE to a valid local reference date (YYYY-MM-DD).');
}

function clockMinutes(clock) {
  const match = /^(0?[1-9]|1[0-2]):([0-5]\d) (AM|PM)$/.exec(clock);
  if (!match) throw new Error('Unknown festival time: ' + clock);
  return ((Number(match[1]) % 12 + (match[3] === 'PM' ? 12 : 0)) * 60) + Number(match[2]);
}

function interval(day, label) {
  const range = label.split(' - ');
  const sprint = /^(.+) \((\d+)-Hour [^)]+\)$/.exec(label);
  const start = clockMinutes(sprint ? sprint[1] : range[0]);
  const end = sprint ? start + Number(sprint[2]) * 60 : clockMinutes(range[1]);
  if (end <= start || !Number.isInteger(day) || day < 1 || day > 2) {
    throw new Error('Invalid festival day or time: ' + label);
  }
  const base = midnight + (day - 1) * dayMs;
  return { startTime: new Date(base + start * 60000), endTime: new Date(base + end * 60000) };
}

// The schedule still describes a different lineup. Keep its entries independent
// until an editor explicitly associates them with the current events.
function programmeSlot(view, item, day, sortOrder) {
  const { title, category, venue, description, time } = item;
  return { id: view + '-' + item.id, view, title, category, venue, description,
    timeLabel: time, day, sortOrder, eventId: null };
}

function festivalRows() {
  const events = shared('EVENTS_DATA');
  const teams = page('team', 'TEAMS');
  const race = page('schedule', 'schedule');
  const hiddenSponsors = page('sponsors', 'hiddenPlaceholderNames');
  const categories = [...new Set(events.map(item => item.category))];
  return {
    eventCategory: categories.map(name => ({ id: 'category-' + slug(name), name, slug: slug(name) })),
    event: events.map((item, sortOrder) => {
      const { id, slug: eventSlug, title, shortDescription, description, venue, rules, teamSize } = item;
      if ((item.day == null) !== (item.time == null)) {
        throw new Error('Expected both a day and a time or neither for ' + eventSlug);
      }
      const festivalDay = item.day == null ? null : Number(item.day.replace(/^Day /, ''));
      // Drafts require non-null bounds. Use the festival window until a slot
      // is assigned, leaving the public day and time labels unset.
      const bounds = festivalDay === null
        ? { startTime: new Date(midnight), endTime: new Date(midnight + 2 * dayMs) }
        : interval(festivalDay, item.time);
      return { id, slug: eventSlug, title, shortDescription, description: description ?? shortDescription,
        venue, rules, teamSize,
        festivalDay, sortOrder, registrationLabel: item.registrationStatus, timeLabel: item.time,
        categoryId: 'category-' + slug(item.category), ...bounds };
    }),
    programmeSlot: [
      ...shared('SCHEDULE_DATA').map((item, i) => programmeSlot('home', item, item.day, i)),
      ...Object.entries(race).flatMap(([day, items]) => items.map((item, i) =>
        programmeSlot('race', item, Number(day), i))),
    ],
    faction: shared('FACTIONS_DATA').map((item, sortOrder) => ({
      id: slug(item.name), slug: slug(item.name), name: item.name, description: item.lore,
      color: item.accentBorder, element: item.element, tagline: item.tagline,
      pointsHighlight: item.pointsHighlight, sortOrder,
    })),
    sponsor: [
      ...shared('SPONSORS_DATA').map(item => ({ ...item, placeholderView: hiddenSponsors.has(item.name) ? 'home' : null })),
      ...page('sponsors', 'sponsorPlaceholders').map(item => ({ ...item, placeholderView: 'directory' })),
    ].map((item, sortOrder) => ({ ...item, slug: slug(item.name), isActive: item.placeholderView === null, sortOrder })),
    team: teams.map(({ id, name, description, faction, color, accent, symbol }, sortOrder) =>
      ({ id, slug: id, name, description, factionLabel: faction, color, accent, symbol, sortOrder })),
    teamMember: teams.flatMap(team => team.members.map((item, sortOrder) => ({
      id: team.id + '-' + item.id, teamId: team.id, name: item.name, designation: item.role,
      photoUrl: item.photo, alias: item.alias, character: item.character, threat: item.threat,
      ability: item.ability, statusLabel: item.status, sortOrder,
    }))),
    merchandise: page('merchandise', 'MERCH_ITEMS').map((item, sortOrder) => ({
      id: item.id, slug: item.id, name: item.title, tag: item.tag, imageUrl: item.image,
      price: item.price === 'TBD' ? null : item.price.replace(/^₹/, '').replaceAll(',', ''), sortOrder, isPublished: true,
    })),
    galleryImage: shared('GALLERY_DATA').map((item, sortOrder) => ({
      id: item.id, title: item.title, description: item.caption, category: item.category,
      eventYear: Number(item.year.replace(/^Yuvaan /, '')), imageUrl: item.imageSrc,
      altText: item.imageAlt ?? item.title, sortOrder, isPublished: true,
    })),
    contactChannel: page('contact', 'CONTACT_CHANNELS').map(({ code, badgeColor, ...fields }, sortOrder) =>
      ({ ...fields, id: code, color: badgeColor, sortOrder })),
    inquiryCategory: page('contact', 'INQUIRY_TYPES').map(({ value, ...fields }, sortOrder) =>
      ({ ...fields, id: value, sortOrder })),
  };
}

try {
  const groups = festivalRows();
  const counts = await prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(483172015)`;
    const imported = new Set((await tx.fixtureImport.findMany()).map(record => record.key));
    const counts = {};
    for (const [model, rows] of Object.entries(groups)) {
      const key = row => model + '/' + row.id;
      const fresh = rows.filter(row => !imported.has(key(row)));
      counts[model] = fresh.length;
      if (fresh.length) {
        // A collision with an independent record fails the entire transaction.
        await tx[model].createMany({ data: fresh });
        await tx.fixtureImport.createMany({ data: fresh.map(row => ({ key: key(row) })) });
      }
    }
    return counts;
  }, { timeout: 30000 });
  console.log('Created festival records:', counts);
} finally {
  await prisma.$disconnect();
}
