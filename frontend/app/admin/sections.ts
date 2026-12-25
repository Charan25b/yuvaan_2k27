import { collection as albums } from "@/app/about/collection";
import { ABOUT_COPY } from "@/lib/content/aboutCopy";
import { applyEdits, type SiteEdits } from "@/lib/content/edits";
import type { Field } from "@/lib/content/fields";
import { ARCHIVE_LIST } from "@/lib/data/aboutPhotos";
import { CONTACT_LIST, TOPIC_LIST } from "@/lib/data/contact";
import { eventArt, LOOKS } from "@/lib/data/eventArt";
import { EVENTS_DATA } from "@/lib/data/festivalData";
import { AREA_LIST, PHOTO_LIST } from "@/lib/data/galleryPhotos";
import { HERO_IMAGES } from "@/lib/data/heroImages";
import { MERCH_LIST } from "@/lib/data/merchandise";
import { PAGE_TEXT, type PageId } from "@/lib/data/pageText";
import { SCHEDULE_LIST } from "@/lib/data/schedule";
import { SPONSOR_LIST } from "@/lib/data/sponsors";
import { MEMBER_LIST, TEAM_LIST } from "@/lib/data/team";

export type Item = { id: string } & Record<string, unknown>;
export type Section = {
  id: string;
  label: string;
  one: string;
  page: string;
  defaults: Item[];
  fields: Field[];
  title: (item: Item) => string;
  note?: (item: Item) => string;
  image?: string;
  sized?: boolean;
  fixed?: boolean;
  keep?: number;
  parent?: { key: string; section: string };
  blank?: Record<string, unknown>;
};

const pick = (...values: string[]) => values.map((value) => ({ value, label: value }));
const text = (key: string) => (item: Item) => String(item[key] ?? "");
const join = (...keys: string[]) => (item: Item) => keys.map((key) => item[key]).filter(Boolean).join(", ");
const list = (items: unknown) => items as Item[];
const lookNames: Record<string, string> = {
  "fashion-show": "Pink", "game-show": "Blue", "squid-game": "Green", "yuvaans-got-latent": "Purple",
  "mr-ms-yuvaan": "Gold", "rap-battle-cypher": "Red", singing: "Indigo", dance: "Amber",
};

export const SECTIONS: Section[] = [
  {
    id: "events", label: "Events", one: "event", page: "/events", defaults: list(EVENTS_DATA.map((event) => ({ ...event, look: event.id, cover: eventArt(event).artwork }))), title: text("title"), note: join("category", "day", "venue"), image: "cover",
    blank: { look: "mr-ms-yuvaan" },
    fields: [
      { key: "title", label: "Event name", kind: "text", required: true, max: 32 },
      { key: "category", label: "Category", kind: "text", required: true, max: 24, half: true },
      { key: "look", label: "Crystal colour", kind: "select", half: true, options: LOOKS.map((value) => ({ value, label: lookNames[value] ?? value })) },
      { key: "shortDescription", label: "Description", kind: "long", required: true, max: 240 },
      { key: "day", label: "Day", kind: "select", half: true, options: pick("Day 1", "Day 2") },
      { key: "time", label: "Time", kind: "text", half: true, max: 40 },
      { key: "venue", label: "Venue", kind: "text", half: true, max: 80 },
      { key: "teamSize", label: "Team size", kind: "text", half: true, max: 40 },
      { key: "registrationStatus", label: "Registration", kind: "select", options: pick("Open", "Closing Soon", "Invite Only") },
      { key: "rules", label: "Rules", kind: "list", hint: "One rule per line" },
      { key: "cover", label: "Cover picture", kind: "image", hint: "Wide pictures work best. Keep the subject in the middle." },
    ],
  },
  {
    id: "schedule", label: "Schedule", one: "slot", page: "/schedule", defaults: list(SCHEDULE_LIST), title: text("title"), note: (item) => [`Day ${item.day}`, item.time, item.venue].filter(Boolean).join(", "),
    blank: { day: "1" },
    fields: [
      { key: "title", label: "Title", kind: "text", required: true, max: 80 },
      { key: "day", label: "Day", kind: "select", required: true, half: true, options: [{ value: "1", label: "Day 1" }, { value: "2", label: "Day 2" }] },
      { key: "time", label: "Time", kind: "text", required: true, half: true, max: 40 },
      { key: "venue", label: "Venue", kind: "text", required: true, half: true, max: 80 },
      { key: "category", label: "Category", kind: "text", required: true, half: true, max: 40 },
      { key: "description", label: "Description", kind: "long", max: 600 },
    ],
  },
  {
    id: "teams", label: "Teams", one: "team", page: "/team", defaults: list(TEAM_LIST), title: text("name"), note: text("faction"),
    blank: { color: "#173c59", accent: "#43c8ff", symbol: "★" },
    fields: [
      { key: "name", label: "Team name", kind: "text", required: true, max: 40 },
      { key: "faction", label: "Tagline", kind: "text", max: 40 },
      { key: "description", label: "Description", kind: "long", max: 300 },
      { key: "color", label: "Board colour", kind: "color", required: true, half: true },
      { key: "accent", label: "Accent colour", kind: "color", required: true, half: true },
      { key: "symbol", label: "Symbol", kind: "text", max: 4 },
    ],
  },
  {
    id: "members", label: "Members", one: "member", page: "/team", defaults: list(MEMBER_LIST), title: text("name"), note: text("role"), image: "photo",
    parent: { key: "team", section: "teams" },
    fields: [
      { key: "name", label: "Name", kind: "text", required: true, max: 60 },
      { key: "team", label: "Team", kind: "select", required: true },
      { key: "role", label: "Role", kind: "text", required: true, max: 80 },
      { key: "level", label: "Level", kind: "select", options: pick("Head", "Core", "Junior"), hint: "Heads get a large card. Core members and juniors are listed below them." },
      { key: "alias", label: "Alias", kind: "text", half: true, max: 40 },
      { key: "character", label: "Character", kind: "text", half: true, max: 40 },
      { key: "photo", label: "Photo", kind: "image" },
    ],
  },
  {
    id: "sponsors", label: "Sponsors", one: "sponsor", page: "/sponsors", defaults: list(SPONSOR_LIST), title: text("name"), note: (item) => (item.secret ? `${item.tier}, not revealed yet` : String(item.tier)), image: "logo",
    blank: { tier: "Associate Partner" },
    fields: [
      { key: "name", label: "Name", kind: "text", required: true, max: 80 },
      { key: "tier", label: "Tier", kind: "select", required: true, options: pick("Title Sponsor", "Powered By", "Associate Partner", "Media & Beverage Partner") },
      { key: "secret", label: "Show as “To be announced”", kind: "toggle" },
      { key: "category", label: "Industry", kind: "text", max: 60 },
      { key: "description", label: "Description", kind: "long", max: 400 },
      { key: "link", label: "Website", kind: "link", max: 300 },
      { key: "logo", label: "Logo", kind: "image", hint: "A PNG with a clear background looks best." },
    ],
  },
  {
    id: "merchandise", label: "Merchandise", one: "item", page: "/merchandise", defaults: list(MERCH_LIST), title: text("title"), note: join("price", "tag"), image: "image",
    fields: [
      { key: "title", label: "Name", kind: "text", required: true, max: 60 },
      { key: "price", label: "Price", kind: "text", required: true, half: true, max: 30 },
      { key: "tag", label: "Ribbon", kind: "text", half: true, max: 24 },
      { key: "details", label: "Details", kind: "long", max: 600, hint: "Shown when someone presses View details" },
      { key: "image", label: "Picture", kind: "image", required: true },
    ],
  },
  {
    id: "areas", label: "Gallery albums", one: "album", page: "/gallery", defaults: list(AREA_LIST), title: text("name"), note: text("when"),
    blank: { focus: "50% 50%" },
    fields: [
      { key: "name", label: "Album name", kind: "text", required: true, max: 40 },
      { key: "when", label: "When", kind: "text", required: true, max: 60 },
      { key: "focus", label: "Cover position", kind: "select", required: true, options: [
        { value: "50% 20%", label: "Top" }, { value: "50% 40%", label: "Upper middle" }, { value: "50% 45%", label: "Just above middle" }, { value: "50% 50%", label: "Middle" }, { value: "50% 60%", label: "Lower middle" }, { value: "50% 82%", label: "Bottom" },
      ] },
    ],
  },
  {
    id: "photos", label: "Gallery photos", one: "photo", page: "/gallery", defaults: list(PHOTO_LIST), title: text("caption"), image: "src", sized: true,
    parent: { key: "area", section: "areas" },
    fields: [
      { key: "src", label: "Photo", kind: "image", required: true },
      { key: "caption", label: "Caption", kind: "text", required: true, max: 120 },
      { key: "area", label: "Album", kind: "select", required: true },
    ],
  },
  {
    id: "hero", label: "Home artwork", one: "picture", page: "/", defaults: list(HERO_IMAGES).map((item, i) => ({ ...item, label: `Picture ${i + 1}` })), title: (item) => String(item.label || "Picture"), image: "src", sized: true, keep: 3,
    fields: [
      { key: "src", label: "Picture", kind: "image", required: true, hint: "Tall pictures work best." },
      { key: "label", label: "Label", kind: "text", max: 40, hint: "Only shown here" },
    ],
  },
  {
    id: "aboutPhotos", label: "About photos", one: "photo", page: "/about", defaults: list(ARCHIVE_LIST), title: text("caption"), note: text("when"), image: "src", sized: true, fixed: true,
    fields: [
      { key: "src", label: "Photo", kind: "image", required: true },
      { key: "caption", label: "Caption", kind: "text", required: true, max: 160 },
      { key: "when", label: "Date shown", kind: "text", required: true, half: true, max: 30 },
      { key: "credit", label: "Credit", kind: "text", half: true, max: 80 },
      { key: "source", label: "Source link", kind: "link", max: 300 },
    ],
  },
  {
    id: "contacts", label: "Contact cards", one: "contact", page: "/contact", defaults: list(CONTACT_LIST), title: text("title"), note: text("role"),
    blank: { badgeColor: CONTACT_LIST[0].badgeColor },
    fields: [
      { key: "title", label: "Title", kind: "text", required: true, max: 60 },
      { key: "role", label: "Handles", kind: "text", required: true, max: 60 },
      { key: "emails", label: "Email addresses", kind: "list", each: "email", hint: "One per line" },
      { key: "phones", label: "Phone numbers", kind: "list", each: "phone", hint: "One per line" },
      { key: "location", label: "Location", kind: "text", max: 100 },
      { key: "badgeColor", label: "Stripe colour", kind: "select", required: true, options: CONTACT_LIST.map((item, i) => ({ value: item.badgeColor, label: ["Blue to orange", "Pink to yellow", "Purple to orange"][i] })) },
    ],
  },
  {
    id: "topics", label: "Contact topics", one: "topic", page: "/contact", defaults: list(TOPIC_LIST), title: text("label"), keep: 1,
    blank: { icon: "general", color: "text-[#ff9e00]" },
    fields: [
      { key: "label", label: "Topic", kind: "text", required: true, max: 60 },
      { key: "icon", label: "Icon", kind: "select", required: true, half: true, options: [
        { value: "partnership", label: "Handshake" }, { value: "event", label: "Calendar" }, { value: "performance", label: "Microphone" }, { value: "accommodation", label: "Bed" }, { value: "general", label: "Speech bubble" },
      ] },
      { key: "color", label: "Icon colour", kind: "select", required: true, half: true, options: TOPIC_LIST.map((item, i) => ({ value: item.color, label: ["Orange", "Yellow", "Pink", "Blue", "Amber"][i] })) },
    ],
  },
];

const labels: Record<PageId, [string, Record<string, string>]> = {
  site: ["Festival details", { title: "Browser title", description: "Search description", year: "Year", dates: "Dates", campus: "Venue", tagline: "Footer tagline", address1: "Address line 1", address2: "Address line 2", organiser: "Organised by", gameLabel: "Game button text", gameUrl: "Game site address" }],
  menu: ["Menu", { events: "Events", schedule: "Schedule", merchandise: "Merchandise", sponsors: "Sponsors", team: "Team", gallery: "Gallery", contact: "Contact", about: "About" }],
  home: ["Home", { line1: "Title, first word", line2: "Title, second word", name: "Title, big word", line3: "Title, last word", burst1: "Burst, line 1", burst2: "Burst, line 2", heading: "Events heading", allEvents: "All events button", select: "Select button" }],
  schedule: ["Schedule", { eyebrow: "Small heading", title: "Title", titleAccent: "Title, coloured part", trackTitle: "Track heading", day1: "Day 1 name", day2: "Day 2 name", closing: "Closing line" }],
  team: ["Team", { eyebrow: "Small heading", title: "Title", titleAccent: "Title, coloured part", intro: "Introduction" }],
  sponsors: ["Sponsors", { title: "Title", tagline: "Tagline", contactTitle: "Enquiries heading", contactText: "Enquiries text", contactButton: "Enquiries button" }],
  merchandise: ["Merchandise", { eyebrow: "Small heading", detailTitle: "Details heading", detailLead: "Details headline", detailText: "Details text" }],
  contact: ["Contact", { badge: "Small heading", title: "Title", campus: "Campus heading", address: "Campus address", map: "Map link", formNote: "Note beside the form", thanksTitle: "Thank-you heading", thanksText: "Thank-you text" }],
  gallery: ["Gallery", { range: "Years shown", closing: "Closing link" }],
};
const limits: Record<string, number> = { year: 4, line1: 10, line2: 8, name: 10, line3: 10, burst1: 12, burst2: 12, gameLabel: 24 };
const optional = new Set(["gameUrl", "line1", "line2", "line3", "eyebrow", "trackTitle"]);

export type PageSection = { id: string; label: string; page: string; fields: Field[]; defaults: Record<string, string> };

export const PAGE_SECTIONS: PageSection[] = (Object.keys(PAGE_TEXT) as PageId[]).map((id) => ({
  id, label: labels[id][0], page: id === "site" || id === "menu" || id === "home" ? "/" : `/${id}`,
  defaults: PAGE_TEXT[id],
  fields: Object.entries(PAGE_TEXT[id]).map(([key, value]): Field => ({
    key, label: labels[id][1][key] ?? key,
    kind: key === "gameUrl" || key === "map" ? "link" : value.length > 60 ? "long" : "text",
    max: id === "menu" ? 16 : limits[key] ?? (value.length > 60 ? 400 : 80),
    required: id !== "menu" && !optional.has(key),
    half: id === "menu" || key in limits,
    hint: key === "gameUrl" ? "Leave empty to use the standard game address" : undefined,
  })),
}));

export const ABOUT_SECTIONS = Object.entries(ABOUT_COPY).map(([id, strings]) => {
  const album = albums.find((item) => item.id === id);
  return { id, label: album?.chapter ?? id, hint: album ? [album.artist, album.title].join(", ") : "", strings };
});

export const findSection = (id: string) => SECTIONS.find((section) => section.id === id);
export const longest = (original: string) => Math.ceil(original.length * 1.4) + 12;

export function fieldsFor(section: Section, edits: SiteEdits): Field[] {
  const parent = section.parent && findSection(section.parent.section);
  if (!parent) return section.fields;
  const options = applyEdits(parent.defaults, edits[parent.id]).map((item) => ({ value: item.id, label: parent.title(item) }));
  return section.fields.map((field) => (field.key === section.parent?.key ? { ...field, options } : field));
}
