export type RaceEvent = {
  id: number;
  title: string;
  time: string;
  venue: string;
  category: string;
  description: string;
};

export const schedule: Record<number, RaceEvent[]> = {
  1: [
    {
      id: 1,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
    {
      id: 2,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
    {
      id: 3,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
    {
      id: 4,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
  ],

  2: [
    {
      id: 5,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
    {
      id: 6,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
    {
      id: 7,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
    {
      id: 8,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
  ],
};

export type ScheduleEntry = { id: string; day: string; title: string; time: string; venue: string; category: string; description: string };
export const SCHEDULE_LIST: ScheduleEntry[] = Object.entries(schedule).flatMap(([day, slots]) =>
  slots.map((slot) => ({ ...slot, id: String(slot.id), day })));
