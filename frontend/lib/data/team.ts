export type Member = {
  id: number;
  name: string;
  alias: string;
  character: string;
  role: string;
  threat: string;
  ability: string;
  status: string;
  photo?: string;
};

export type Team = {
  id: string;
  name: string;
  faction: string;
  description: string;
  color: string;
  accent: string;
  symbol: string;
  members: Member[];
};

export const TEAMS: Team[] = [
  {
    id: "technical",
    name: "Technical Team",
    faction: "THE HEROES",
    description: "Technical setup and systems.",
    color: "#173c59",
    accent: "#43c8ff",
    symbol: "⚡",
    members: [
      {
        id: 1,
        name: "Name unavailable",
        alias: "THE ARCHITECT",
        character: "Iron Man",
        role: "Technical Team",
        threat: "EXTREME",
        ability: "Engineering, technology and innovation",
        status: "ACTIVE",
      },
      {
        id: 2,
        name: "Name unavailable",
        alias: "THE STRATEGIST",
        character: "Doctor Strange",
        role: "Technical Team",
        threat: "HIGH",
        ability: "Problem solving and strategic thinking",
        status: "ACTIVE",
      },
      {
        id: 3,
        name: "Name unavailable",
        alias: "THE INVENTOR",
        character: "Shuri",
        role: "Technical Team",
        threat: "HIGH",
        ability: "Creative engineering and experimentation",
        status: "ACTIVE",
      },
      {
        id: 4,
        name: "Name unavailable",
        alias: "THE GUARDIAN",
        character: "Spider-Man",
        role: "Technical Team",
        threat: "HIGH",
        ability: "Adaptability and quick thinking",
        status: "ACTIVE",
      },
    ],
  },
  {
    id: "sponsorship",
    name: "Sponsorship Team",
    faction: "THE VILLAINS",
    description: "Sponsorship and partner outreach.",
    color: "#541b23",
    accent: "#ff454f",
    symbol: "☠",
    members: [
      {
        id: 5,
        name: "Name unavailable",
        alias: "THE PUPPET MASTER",
        character: "Loki",
        role: "Sponsorship Team",
        threat: "MAXIMUM",
        ability: "Negotiation, persuasion and manipulation",
        status: "UNDER SURVEILLANCE",
      },
      {
        id: 6,
        name: "Name unavailable",
        alias: "THE MASTER MIND",
        character: "Lex Luthor",
        role: "Sponsorship Team",
        threat: "EXTREME",
        ability: "Strategy and resource acquisition",
        status: "ACTIVE",
      },
      {
        id: 7,
        name: "Name unavailable",
        alias: "THE CHAOS AGENT",
        character: "Joker",
        role: "Sponsorship Team",
        threat: "MAXIMUM",
        ability: "Unpredictable ideas and persuasion",
        status: "WANTED",
      },
      {
        id: 8,
        name: "Name unavailable",
        alias: "THE OVERLORD",
        character: "Thanos",
        role: "Sponsorship Team",
        threat: "MAXIMUM",
        ability: "Leadership and strategic planning",
        status: "ACTIVE",
      },
    ],
  },
  {
    id: "design",
    name: "Design Team",
    faction: "THE ILLUSIONISTS",
    description: "Design and visual identity.",
    color: "#38234e",
    accent: "#c18bff",
    symbol: "✦",
    members: [
      {
        id: 9,
        name: "Name unavailable",
        alias: "THE ILLUSIONIST",
        character: "Mysterio",
        role: "Design Team",
        threat: "HIGH",
        ability: "Visual storytelling and creative design",
        status: "ACTIVE",
      },
      {
        id: 10,
        name: "Name unavailable",
        alias: "THE ENCHANTRESS",
        character: "Scarlet Witch",
        role: "Design Team",
        threat: "EXTREME",
        ability: "Art direction and visual imagination",
        status: "ACTIVE",
      },
    ],
  },
  {
    id: "marketing",
    name: "Marketing Team",
    faction: "THE MANIPULATORS",
    description: "Marketing and communications.",
    color: "#594020",
    accent: "#ffbd55",
    symbol: "◈",
    members: [
      {
        id: 11,
        name: "Name unavailable",
        alias: "THE SHOWMAN",
        character: "Green Goblin",
        role: "Marketing Team",
        threat: "HIGH",
        ability: "Promotion and audience engagement",
        status: "ACTIVE",
      },
      {
        id: 12,
        name: "Name unavailable",
        alias: "THE TRICKSTER",
        character: "Harley Quinn",
        role: "Marketing Team",
        threat: "HIGH",
        ability: "Communication and creative campaigns",
        status: "ACTIVE",
      },
    ],
  },
  {
    id: "management",
    name: "Management Team",
    faction: "THE OVERLORDS",
    description: "Festival operations and coordination.",
    color: "#34383c",
    accent: "#d7d7d7",
    symbol: "♛",
    members: [
      {
        id: 13,
        name: "Name unavailable",
        alias: "THE COMMANDER",
        character: "Darth Vader",
        role: "Management Team",
        threat: "MAXIMUM",
        ability: "Leadership and coordination",
        status: "ACTIVE",
      },
      {
        id: 14,
        name: "Name unavailable",
        alias: "THE MASTER PLAN",
        character: "Doctor Doom",
        role: "Management Team",
        threat: "EXTREME",
        ability: "Organisation and strategic execution",
        status: "ACTIVE",
      },
    ],
  },
  {
    id: "content",
    name: "Content Team",
    faction: "THE STORYTELLERS",
    description: "Festival writing and communications.",
    color: "#4b2932",
    accent: "#ff8d9d",
    symbol: "✎",
    members: [
      {
        id: 15,
        name: "Name unavailable",
        alias: "THE NARRATOR",
        character: "Riddler",
        role: "Content Team",
        threat: "HIGH",
        ability: "Storytelling and communication",
        status: "ACTIVE",
      },
      {
        id: 16,
        name: "Name unavailable",
        alias: "THE CHAOS WRITER",
        character: "Deadpool",
        role: "Content Team",
        threat: "HIGH",
        ability: "Creative writing and humour",
        status: "ACTIVE",
      },
    ],
  },
];

export const FEST_HEADS: Team = {
  id: "fest-heads",
  name: "FEST HEADS",
  faction: "FESTIVAL LEADERSHIP",
  description: "Overall leadership and coordination for Yuvaan 2027.",
  color: "#3b301c",
  accent: "#e2be68",
  symbol: "★",
  members: [
    {
      id: 3,
      name: "B. Siri Chandana",
      alias: "THE ORCHESTRATOR",
      character: "",
      role: "Cultural Secretary, SGC; Fest Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 1,
      name: "Harsh Brijesh Dubey",
      alias: "THE KINGPIN",
      character: "",
      role: "President, SGC; Sponsorship Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 2,
      name: "Sagar Raghav",
      alias: "THE UNDERBOSS",
      character: "",
      role: "Vice-President, SGC; Sponsorship Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 4,
      name: "Venkata Charan Boggavarapu",
      alias: "THE KERNEL",
      character: "",
      role: "Technical Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 5,
      name: "Tahoor",
      alias: "THE CODEBREAKER",
      character: "",
      role: "Technical Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 6,
      name: "Lokesh",
      alias: "THE ILLUSIONIST",
      character: "",
      role: "Design Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 7,
      name: "Ridhima",
      alias: "THE FORGER",
      character: "",
      role: "Design Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 8,
      name: "Yogamruth Bhukya",
      alias: "THE DIPLOMAT",
      character: "",
      role: "PR Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 9,
      name: "Navya",
      alias: "THE SPOKESMAN",
      character: "",
      role: "PR Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 10,
      name: "Lekith Kukunuri",
      alias: "THE COORDINATOR",
      character: "",
      role: "EM Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 11,
      name: "Dhruv Agarwal",
      alias: "THE STRATEGIST",
      character: "",
      role: "EM Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 12,
      name: "Gaurav Dwivedi",
      alias: "THE WATCHER",
      character: "",
      role: "Media/Marketing Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 13,
      name: "Moksh Parmar",
      alias: "THE CHRONICLER",
      character: "",
      role: "Media/Marketing Team Head",
      threat: "",
      ability: "",
      status: "",
    },
  ],
};

export const TEAM_DISPLAY_NAMES: Record<string, string> = {
  marketing: "PR Team",
  management: "Event Management Team",
  content: "Media/Marketing Team",
};

export type TeamEntry = { id: string; name: string; faction: string; description: string; color: string; accent: string; symbol: string };
export const TEAM_LIST: TeamEntry[] = [FEST_HEADS, ...TEAMS].map(({ id, name, faction, description, color, accent, symbol }) =>
  ({ id, name: TEAM_DISPLAY_NAMES[id] ?? name, faction, description, color, accent, symbol }));

export type MemberEntry = { id: string; team: string; name: string; alias: string; role: string; character: string; photo?: string };
export const MEMBER_LIST: MemberEntry[] = FEST_HEADS.members.map(({ id, name, alias, role, character }) =>
  ({ id: `head-${id}`, team: FEST_HEADS.id, name, alias, role, character }));
