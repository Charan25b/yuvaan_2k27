export const paths = {
  Home: "/",
  Leaderboards: "/leaderboard",
  "Game Store": "/store",
  "Events & Tickets": "/events",
  "Rules & Help": "/rules",
  "My Profile": "/profile",
} as const;
export type PageName = keyof typeof paths;
