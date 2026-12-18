// Preview values. Keep festival copy in festival.json in sync with the festival frontend.
export const DAILY = 5;
export const caps = [0, 1000, 2500, 5000, 8500, 13000, 20000];
export const games = [
  {
    name: "Skybound",
    multiplier: 100,
    action: "Flap",
    description:
      "Tap or press Space to flap. Fly between the grass pillars. Each gap is worth one point.",
  },
  {
    name: "TowerStack",
    multiplier: 50,
    action: "Drop",
    description:
      "Tap or press Space to place a block. Only the overlap stays. Build as high as you can.",
  },
  {
    name: "Campus Cricket",
    multiplier: 10,
    action: "Swing",
    description:
      "Tap or press Space as the ball crosses the gold strike zone. Hit the center for six. You get six deliveries.",
  },
];
export const characters = [
  "Ember Knight",
  "Grove Ranger",
  "Sky Mage",
  "Tide Guardian",
];
export const colors = ["#ff7357", "#89df4c", "#ce9aff", "#62cfff"];
export const rewards = [
  {
    id: "pins",
    name: "Faction Collector Enamel Pins (Set of 4)",
    price: 200,
    icon: "star",
  },
  { id: "swag", name: "Sponsor swag", price: 400, icon: "chest" },
  { id: "coupon", name: "Sponsor coupon", price: 600, icon: "coin" },
  { id: "product", name: "Sponsor product", price: 800, icon: "cube" },
  { id: "pass", name: "Yuvaan event ticket", price: 1200, icon: "ticket" },
] as const;

// Count festival calendar days at midnight IST, including days before registration.
export function allowance(now: number, launch: number) {
  const day = (time: number) => Math.floor((time + 19800000) / 86400000);
  return Math.max(0, day(now) - day(launch) + 1) * DAILY;
}

export type Player = {
  avatar: string | null;
  handle: string;
  name: string;
  college: string;
  team: number;
  score: number;
  rank: number;
};
export type Team = {
  team: number;
  score: number;
  members: number;
  rank: number;
  top: Player[];
};
export type Run = {
  game: number;
  ended: number;
  raw: number;
  credited: number;
  points: number;
  official: number;
};
export type World = {
  signedIn: boolean;
  mine:
    | null
    | (Player & {
        email: string;
        phone: string;
        credits: number;
        wallet: number;
        showcase: number;
        level: number;
        inventory: string[];
        recent: Run[];
        records: { game: number; best: number; attempts: number }[];
      });
  stats: { players: number; points: number; plays: number };
  teams: Team[];
  leaders: Player[];
  questReady: boolean;
  demoPosters: boolean;
  preview: boolean;
};
export type Round = {
  id: string;
  seed: number;
  game: number;
  credited: boolean;
};
export type Result = { raw: number; points: number; official: number };
