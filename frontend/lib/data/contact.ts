export const CONTACT_CHANNELS = [
  {
    code: "CONTACT 01",
    role: "GENERAL INQUIRIES",
    title: "General Contact",
    email: "yuvaan@iiitg.ac.in",
    phone: "+91 63099 57309",
    location: "",
    badgeColor: "from-[#4355db] via-[#d6299b] to-[#ff8c42]",
  },
  {
    code: "CONTACT 02",
    role: "SPONSORSHIPS",
    title: "Partnership Inquiries",
    email: "presidentsgc@iiitg.ac.in",
    phone: "+91 95800 10704",
    location: "",
    badgeColor: "from-[#d6299b] via-[#ff477e] to-[#ffb703]",
  },
  {
    code: "CONTACT 03",
    role: "WEBSITE & TECHNICAL SUPPORT",
    title: "WEBSITE SUPPORT",
    email: "boggavarapu.charan25b@iiitg.ac.in",
    phone: "+91 9121999466",
    location: "",
    badgeColor: "from-[#7209b7] via-[#f72585] to-[#ff9e00]",
  },
];

export const EXTRA_CONTACT_DETAILS: Record<
  string,
  { emails: string[]; phones: string[] }
> = {
  "CONTACT 01": {
    emails: ["gsculturalsgc@iiitg.ac.in"],
    phones: [],
  },
  "CONTACT 02": {
    emails: ["vicepresidentsgc@iiitg.ac.in"],
    phones: ["+91 98979 58122"],
  },
  "CONTACT 03": {
    emails: ["mohammad.tahoor25b@iiitg.ac.in"],
    phones: ["+91 6307201613"],
  },
};

export const INQUIRY_TYPES = [
  { value: "SPONSORSHIP", label: "Sponsorship & Partnerships", icon: "partnership", color: "text-[#ff8c42]" },
  { value: "EVENTS", label: "Event Participation & Registration", icon: "event", color: "text-[#facc15]" },
  { value: "PROSHOW", label: "Artist & Performance Bookings", icon: "performance", color: "text-[#f72585]" },
  { value: "ACCOMMODATION", label: "Accommodation & Travel", icon: "accommodation", color: "text-[#60a5fa]" },
  { value: "GENERAL", label: "General Inquiry", icon: "general", color: "text-[#ff9e00]" },
] as const;

export type ContactEntry = { id: string; code: string; role: string; title: string; emails: string[]; phones: string[]; location: string; badgeColor: string };
export const CONTACT_LIST: ContactEntry[] = CONTACT_CHANNELS.map(({ code, email, phone, ...rest }) => ({
  ...rest, id: code.toLowerCase().replace(" ", "-"), code,
  emails: [email, ...(EXTRA_CONTACT_DETAILS[code]?.emails ?? [])],
  phones: [phone, ...(EXTRA_CONTACT_DETAILS[code]?.phones ?? [])],
}));

export type TopicEntry = { id: string; label: string; icon: string; color: string };
export const TOPIC_LIST: TopicEntry[] = INQUIRY_TYPES.map(({ value, ...rest }) => ({ ...rest, id: value }));
