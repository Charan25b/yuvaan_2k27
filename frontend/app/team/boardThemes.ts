import { FEST_HEADS, type MemberEntry, type TeamEntry } from "@/lib/data/team";

export type BoardTheme = "command" | "wired" | "brocade" | "screens" | "rumour" | "mats" | "rally";

const THEMES: Record<string, BoardTheme> = {
  [FEST_HEADS.id]: "command",
  technical: "wired",
  sponsorship: "brocade",
  design: "screens",
  marketing: "rumour",
  management: "mats",
  content: "rally",
};

export const themeOf = (team: TeamEntry): BoardTheme => THEMES[team.id] ?? "command";

export function peopleOf(team: TeamEntry, members: MemberEntry[]) {
  const own = members.filter((member) => member.team === team.id);
  if (team.id === FEST_HEADS.id) return own;
  const base = team.name.replace(/ team$/i, "").trim();
  const words = base.split(/\s+/);
  const names = [base, words.length > 1 ? words.map((word) => word[0]).join("") : base].map((name) => `${name} team head`.toLowerCase());
  const leads = members.filter((member) => member.team === FEST_HEADS.id && member.role
    .toLowerCase().split(/[;,]/).some((role) => names.includes(role.trim())));
  return [...leads, ...own.filter((member) => !leads.some((lead) => lead.name === member.name))];
}

export type Level = "Head" | "Core" | "Junior";

export function levelOf(member: MemberEntry): Level {
  if (member.team === FEST_HEADS.id) return "Head";
  if (member.level === "Head" || member.level === "Core" || member.level === "Junior") return member.level;
  if (/\bjunior\b/i.test(member.role)) return "Junior";
  return /\b(head|lead)\b/i.test(member.role) ? "Head" : "Core";
}
