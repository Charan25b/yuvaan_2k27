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
    faction: "",
    description: "Technical setup and systems.",
    color: "#1c1526",
    accent: "#54c7dc",
    symbol: "電",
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
    faction: "",
    description: "Sponsorship and partner outreach.",
    color: "#2a0f3d",
    accent: "#f3c54f",
    symbol: "金",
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
    faction: "",
    description: "Design and visual identity.",
    color: "#24324a",
    accent: "#e8674a",
    symbol: "絵",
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
    faction: "",
    description: "Marketing and communications.",
    color: "#1f8fd8",
    accent: "#ffd21f",
    symbol: "噂",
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
    faction: "",
    description: "Festival operations and coordination.",
    color: "#211a2b",
    accent: "#e84d86",
    symbol: "時",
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
    faction: "",
    description: "Festival writing and communications.",
    color: "#0f7f86",
    accent: "#ff8a1f",
    symbol: "球",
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
  name: "Fest Heads",
  faction: "",
  description: "Overall leadership and coordination for Yuvaan 2027.",
  color: "#160a24",
  accent: "#9be15d",
  symbol: "令",
  members: [
    {
      id: 3,
      name: "B. Siri Chandana",
      alias: "",
      character: "",
      role: "Cultural Secretary, SGC; Fest Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 1,
      name: "Harsh Brijesh Dubey",
      alias: "",
      character: "",
      role: "President, SGC; Sponsorship Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 2,
      name: "Sagar Raghav",
      alias: "",
      character: "",
      role: "Vice-President, SGC; Sponsorship Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 4,
      name: "Venkata Charan Boggavarapu",
      alias: "",
      character: "",
      role: "Technical Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 5,
      name: "Tahoor",
      alias: "",
      character: "",
      role: "Technical Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 6,
      name: "Lokesh",
      alias: "",
      character: "",
      role: "Design Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 7,
      name: "Ridhima",
      alias: "",
      character: "",
      role: "Design Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 8,
      name: "Yogamruth Bhukya",
      alias: "",
      character: "",
      role: "PR Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 9,
      name: "Navya",
      alias: "",
      character: "",
      role: "PR Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 10,
      name: "Lekith Kukunuri",
      alias: "",
      character: "",
      role: "EM Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 11,
      name: "Dhruv Agarwal",
      alias: "",
      character: "",
      role: "EM Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 12,
      name: "Gaurav Dwivedi",
      alias: "",
      character: "",
      role: "Media/Marketing Team Head",
      threat: "",
      ability: "",
      status: "",
    },
    {
      id: 13,
      name: "Moksh Parmar",
      alias: "",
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

export type MemberEntry = { id: string; team: string; name: string; alias: string; role: string; level?: string; character: string; photo?: string };
export const MEMBER_LIST: MemberEntry[] = FEST_HEADS.members.map(({ id, name, alias, role, character }) =>
  ({ id: `head-${id}`, team: FEST_HEADS.id, name, alias, role, character }));
