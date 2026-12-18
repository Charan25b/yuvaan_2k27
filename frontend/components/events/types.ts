import { EventItem } from "@/lib/data/festivalData";

export interface ComicBookData {
  event: EventItem;
  issueNumber: number;
  bgColor: string;
  accentColor: string;
  burstText: string;
}

export interface WebChain {
  id: number;
  anchorX: number;
  ceilingAnchor: { x: number; y: number };
  cards: import("./physics").PhysicalCard[];
  webMidpoints: import("./physics").PhysicalWebMidpoint[];
}
