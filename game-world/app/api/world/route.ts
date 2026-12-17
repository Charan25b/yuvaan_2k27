import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import {
  allowance,
  caps,
  games,
  rewards,
  type Player,
  type Team,
  type World,
} from "@/lib/rules";
import { verify } from "@/lib/engine";

export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const fail = (error: string, status = 400) => reply({ error }, status);
const db = () => env.DB!;
const sql = (query: string, ...args: (string | number)[]) =>
  db()
    .prepare(query)
    .bind(...args);
const codes = () =>
  env.QUEST_CODES?.split(",")
    .map((s) => s.trim())
    .filter(Boolean) ?? [];
const isPreview = () => !env.LAUNCH_IST;
async function credits() {
  const launch = env.LAUNCH_IST
    ? Date.parse(env.LAUNCH_IST + "T00:00:00+05:30")
    : (await sql("SELECT MIN(joined) FROM players").first<number>(
        "MIN(joined)",
      )) || Date.now();
  return allowance(Date.now(), launch);
}

const ranking = `WITH scores AS (
 SELECT p.handle,p.team,p.name,p.college,(SELECT id FROM avatars WHERE player=p.id) avatar,
 coalesce(sum(r.official),0) score
 FROM players p LEFT JOIN runs r ON p.id=r.player GROUP BY p.id),
 board AS (SELECT *,rank() OVER(ORDER BY score DESC) rank,
 row_number() OVER(PARTITION BY team ORDER BY score DESC,handle) pos FROM scores)`;
const balance = `(SELECT coalesce(sum(points),0) FROM runs WHERE player=?1 AND credited=1)
            - (SELECT coalesce(sum(spent),0) FROM inventory WHERE player=?1)`;

export async function GET(request: Request) {
  const user = await getChatGPTUser();
  const id = user?.userId ?? "";
  const params = new URL(request.url).searchParams;
  const p = await sql(
    "SELECT handle,team,level,phone FROM players WHERE id=?",
    id,
  ).first<{ handle: string; team: number; level: number; phone: string }>();
  const teamOnly = params.has("mine");
  if (teamOnly && !p) return fail("Join a faction to view its roster.", 403);
  const offset = Math.max(0, Number.parseInt(params.get("offset") || "0") || 0);
  const [stats, leaders, groups, top] = await db().batch<
    Record<string, unknown>
  >([
    sql(`SELECT (SELECT count(*) FROM players) players,count(ended) plays,
        coalesce(sum(points) FILTER (WHERE credited=1),0) points FROM runs`),
    sql(
      ranking +
        " SELECT handle,name,college,team,score,rank,avatar FROM board WHERE ?=-1 OR team=? ORDER BY score DESC,handle LIMIT 50 OFFSET ?",
      teamOnly ? p!.team : -1,
      p?.team ?? -1,
      offset,
    ),
    sql(
      ranking +
        " SELECT team,sum(score) score,count(*) members FROM board GROUP BY team",
    ),
    sql(ranking + " SELECT * FROM board WHERE pos<=3 ORDER BY pos"),
  ]);
  const teams = [0, 1, 2, 3]
    .map((team) => {
      const group = groups.results.find((t) => t.team === team);
      return {
        team,
        score: Number(group?.score ?? 0),
        members: Number(group?.members ?? 0),
        rank: 0,
        top: (top.results as Player[]).filter((t) => t.team === team),
      };
    })
    .sort((a, b) => b.score - a.score);
  teams.forEach(
    (t) => (t.rank = teams.findIndex((a) => a.score === t.score) + 1),
  );
  let mine: World["mine"] = null;
  if (p && user) {
    const [personal, items, recent, records] = await db().batch<
      Record<string, unknown>
    >([
      sql(
        ranking +
          ` SELECT *, ${balance} wallet,
       (SELECT coalesce(sum(points),0) FROM runs WHERE player=?1 AND credited=0) showcase,
       ?2-(SELECT count(*) FROM runs WHERE player=?1 AND credited=1) credits
       FROM board WHERE handle=?3`,
        id,
        await credits(),
        p.handle,
      ),
      sql("SELECT reward FROM inventory WHERE player=? ORDER BY time DESC", id),
      sql(
        "SELECT game,ended,raw,credited,points,official FROM runs WHERE player=? AND ended IS NOT NULL ORDER BY ended DESC LIMIT 6",
        id,
      ),
      sql(
        "SELECT game,max(raw) best,count(*) attempts FROM runs WHERE player=? AND ended IS NOT NULL GROUP BY game",
        id,
      ),
    ]);
    mine = {
      ...personal.results[0],
      level: p.level,
      email: user.email,
      phone: p.phone,
      inventory: items.results.map((i) => i.reward),
      recent: recent.results,
      records: records.results,
    } as World["mine"];
  }
  return reply({
    signedIn: !!user,
    stats: stats.results[0],
    leaders: leaders.results,
    teams: teams as Team[],
    mine,
    preview: isPreview(),
    demoPosters: isPreview() && !codes().length,
    questReady:
      codes().length === caps.length - 1 || (isPreview() && !codes().length),
  });
}

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
export async function POST(request: Request) {
  if (
    !request.headers.get("content-type")?.startsWith("application/json") ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail("Use this site to submit your request.", 403);
  const user = await getChatGPTUser();
  if (!user) return fail("Sign in to save your progress.", 401);
  const id = user.userId;
  const text = await request.text();
  if (text.length > 50000) return fail("Request too large.");
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return fail("Invalid request.");
  }
  if (!body?.action) return fail("Choose an action.");
  const player = await sql("SELECT level FROM players WHERE id=?", id).first<{
    level: number;
  }>();
  if (body.action === "join" && !player) {
    const handle = clean(body.handle).toLowerCase(),
      name = clean(body.name),
      college = clean(body.college),
      phone = clean(body.phone);
    if (
      !/^[a-z0-9_]{3,20}$/.test(handle) ||
      !name ||
      name.length > 50 ||
      !college ||
      college.length > 100 ||
      (phone && !/^[+()0-9 -]{7,20}$/.test(phone))
    )
      return fail("Check your name, username, college and contact details.");
    // Choose randomly among the smallest factions inside the insert statement.
    const inserted = await sql(
      `WITH factions(n) AS (VALUES (0),(1),(2),(3))
    INSERT OR IGNORE INTO players (id,handle,name,college,phone,team,joined)
    SELECT ?,?,?,?,?,n,? FROM factions ORDER BY (SELECT count(*) FROM players WHERE team=n),random() LIMIT 1`,
      id,
      handle,
      name,
      college,
      phone,
      Date.now(),
    ).run();
    return inserted.meta.changes
      ? reply({ ok: true })
      : fail("That username is taken. Choose another.");
  }
  if (!player) return fail("Create your player profile first.");
  if (body.action === "start") {
    const { game, credited } = body;
    if (
      !Number.isInteger(game) ||
      !games[game] ||
      typeof credited !== "boolean"
    )
      return fail("Choose a game and mode.");
    const key = crypto.randomUUID(),
      seed = crypto.getRandomValues(new Uint16Array(1))[0];
    const result = await sql(
      `INSERT INTO runs (id,player,game,credited,seed,cap,started)
     SELECT ?1,?2,?3,?4,?5,?6,?7 WHERE ?4=0 OR (SELECT count(*) FROM runs WHERE player=?2 AND credited=1)<?8`,
      key,
      id,
      game,
      Number(credited),
      seed,
      caps[player.level],
      Date.now(),
      await credits(),
    ).run();
    return result.meta.changes
      ? reply({ id: key, seed, game, credited })
      : fail("No credits left. Try a practice round.");
  }
  if (body.action === "finish") {
    const key = clean(body.id);
    const run = await sql(
      "SELECT game,seed,started FROM runs WHERE id=? AND player=? AND ended IS NULL",
      key,
      id,
    ).first<{ game: number; seed: number; started: number }>();
    if (!run) return fail("This round is already closed or unavailable.");
    const now = Date.now();
    const raw = verify(
      run.game,
      run.seed,
      body.ticks,
      body.inputs,
      now - run.started,
    );
    if (raw === null) return fail("The round could not be verified.");
    const points = raw * games[run.game].multiplier;
    // One atomic update consumes the round once and clips only the official award.
    const result = await sql(
      `UPDATE runs SET raw=?1,points=?2,ended=?3,
      official=credited*max(0,min(?2,cap-(SELECT coalesce(sum(official),0) FROM runs WHERE player=?4)))
      WHERE player=?4 AND id=?5 AND ended IS NULL RETURNING raw,points,official`,
      raw,
      points,
      now,
      id,
      key,
    ).first();
    return result ? reply(result) : fail("Round already saved.");
  }
  if (body.action === "unlock") {
    const next = player.level + 1;
    const expected =
      codes()[next - 1] ||
      (isPreview() && !codes().length ? "DEMO-" + next : "");
    if (!expected || !caps[next] || clean(body.code) !== expected)
      return fail("Use the poster for your next level.");
    const result = await sql(
      `UPDATE players SET level=level+1 WHERE id=?1 AND level=?2 AND
      (SELECT coalesce(sum(official),0) FROM runs WHERE player=?1)>=?3`,
      id,
      player.level,
      caps[player.level],
    ).run();
    return result.meta.changes
      ? reply({ ok: true })
      : fail("Reach the current level cap before scanning again.");
  }
  if (body.action === "redeem" && isPreview()) {
    const item = rewards.find((r) => r.id === body.reward);
    if (!item) return fail("Unknown reward.");
    const result = await sql(
      `INSERT OR IGNORE INTO inventory (player,reward,spent,time)
      SELECT ?1,?2,?3,?4 WHERE ${balance}>=?3`,
      id,
      item.id,
      item.price,
      Date.now(),
    ).run();
    return result.meta.changes
      ? reply({ ok: true })
      : fail("Check your balance and inventory.");
  }
  return fail("This action is unavailable.");
}
