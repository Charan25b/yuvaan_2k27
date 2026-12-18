import {
  blob,
  index,
  integer,
  sqliteTable,
  text,
  primaryKey,
} from "drizzle-orm/sqlite-core";

export const players = sqliteTable("players", {
  id: text().primaryKey(),
  handle: text().notNull().unique(),
  name: text().notNull(),
  college: text().notNull(),
  phone: text().notNull(),
  team: integer().notNull(),
  joined: integer().notNull(),
  level: integer().notNull().default(0),
});

export const avatars = sqliteTable("avatars", {
  id: text().primaryKey(),
  player: text()
    .notNull()
    .unique()
    .references(() => players.id, { onDelete: "cascade" }),
  photo: blob({ mode: "buffer" }).notNull(),
});

export const runs = sqliteTable(
  "runs",
  {
    id: text().primaryKey(),
    player: text()
      .notNull()
      .references(() => players.id),
    game: integer().notNull(),
    credited: integer().notNull(),
    seed: integer().notNull(),
    cap: integer().notNull(),
    started: integer().notNull(),
    ended: integer(),
    raw: integer(),
    points: integer().notNull().default(0),
    official: integer().notNull().default(0),
  },
  (t) => [index("runs_by_player").on(t.player, t.ended)],
);

export const inventory = sqliteTable(
  "inventory",
  {
    player: text()
      .notNull()
      .references(() => players.id),
    reward: text().notNull(),
    spent: integer().notNull(),
    time: integer().notNull(),
  },
  (t) => [primaryKey({ columns: [t.player, t.reward] })],
);
