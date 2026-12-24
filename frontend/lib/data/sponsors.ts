import { SPONSORS_DATA, type SponsorItem } from "./festivalData";

export const hiddenPlaceholderNames = new Set([
  "National Technology Partner",
  "Regional Innovation Board",
  "Audio & Entertainment Collective",
  "Campus Refreshment Brand",
  "Gaming Gear Manufacturer",
  "Youth Media Network",
]);

export const sponsorPlaceholders: SponsorItem[] = [
  {
    id: "placeholder-title",
    name: "Title sponsor to be announced",
    tier: "Title Sponsor",
    description: "",
    category: "PLACEHOLDER",
  },
  {
    id: "placeholder-powered-by",
    name: "Powered by sponsor to be announced",
    tier: "Powered By",
    description: "",
    category: "PLACEHOLDER",
  },
  {
    id: "placeholder-event-partner",
    name: "Event partner to be announced",
    tier: "Associate Partner",
    description: "",
    category: "PLACEHOLDER",
  },
];

export type SponsorEntry = { id: string; name: string; tier: string; category: string; description: string; logo?: string; link?: string; secret?: boolean };
const confirmed = SPONSORS_DATA.filter((sponsor) => !hiddenPlaceholderNames.has(sponsor.name));
export const SPONSOR_LIST: SponsorEntry[] = confirmed.length
  ? confirmed.map(({ id, name, tier, description, category }) => ({ id, name, tier, description, category }))
  : sponsorPlaceholders.map(({ id, name, tier, description }) => ({ id, name, tier, description, category: "", secret: true }));
