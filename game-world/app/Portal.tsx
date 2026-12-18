"use client";

import {
  useId,
  useState,
  useEffect,
  useRef,
  type FormEvent,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import {
  games,
  characters,
  colors,
  rewards,
  caps,
  DAILY,
  type World,
  type Player,
  type Round,
  type Result,
} from "@/lib/rules";
import { events, merch, factions } from "@/lib/festival.json";
import { Pixel, type Icon } from "./Pixel";
import { paths, type PageName } from "./paths";
import { Picture, PictureEditor, guestPictureKey } from "./Picture";
import Arcade from "./Arcade";

const fest = "https://yuvaan2k27.netlify.app";
const intro = "https://introyuvaan27.netlify.app/";
const format = (value?: number) =>
  value === undefined ? "–" : value.toLocaleString("en-IN");
const nav = [
  ["Home", "home"],
  ["Play Games", "sword"],
  ["Leaderboards", "cup"],
  ["Game Store", "chest"],
  ["Events & Tickets", "ticket"],
  ["Rules & Help", "book"],
] as const;
const links = [
  ["My Profile", "face", "View your progress"],
  ["Game Store", "chest", "Redeem your points"],
  ["Events & Tickets", "ticket", "Explore Yuvaan events"],
  ["Rules & Help", "book", "Scoring and FAQs"],
] as const;
type DialogName =
  | "Play Games"
  | "Notifications"
  | "Campus Quest"
  | "Player"
  | "Round"
  | "Menu";
const emptyTeams = factions.map((_, team) => ({
  team,
  score: 0,
  rank: 1,
  members: 0,
  top: [] as Player[],
}));

async function request<T>(body?: object, query = ""): Promise<T> {
  const res = await fetch(
    "/api/world" + query,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const result = (await res.json()) as T & { error?: string };
  if (!res.ok) throw new Error(result.error || "Try again in a moment.");
  return result;
}
function Title({ icon, children }: { icon: Icon; children: ReactNode }) {
  return (
    <h2>
      <Pixel name={icon} size={35} />
      {children}
    </h2>
  );
}
// The shared image contains four 768 × 512 panels. Inset each crop to skip the seams.
function CardArt({ index }: { index: number }) {
  const x = (index % 2) * 768 + 4;
  const y = Math.floor(index / 2) * 512 + 4;
  return (
    <span className="cardArt" aria-hidden="true">
      <svg viewBox={`${x} ${y} 760 504`} preserveAspectRatio="xMidYMid slice">
        <image href="/art/games.webp" width="1536" height="1024" />
      </svg>
    </span>
  );
}

function Tiles({ select }: { select: (game: number) => void }) {
  const id = useId();
  return (
    <div className="tiles">
      {games.map((g, i) => (
        <button
          key={i}
          className="tile"
          aria-label={g.name}
          aria-describedby={`${id}-multiplier-${i}`}
          onClick={() => select(i)}
        >
          <CardArt index={i} />
          <span className="caption">
            {g.name}
            <span className="multiplier" id={`${id}-multiplier-${i}`}>
              {g.multiplier}×
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
function PageColumns({
  children,
  side,
}: {
  children: ReactNode;
  side: ReactNode;
}) {
  return (
    <div className="pageColumns">
      <section className="slab pagePanel">{children}</section>
      <aside className="slab pagePanel">{side}</aside>
    </div>
  );
}

function Stats({ stats }: { stats?: World["stats"] }) {
  return (
    <div className="stats slab" aria-label="Game world statistics">
      {(
        [
          [
            "people",
            stats?.players,
            stats?.players === 1 ? "Registered player" : "Registered players",
          ],
          [
            "pad",
            stats?.plays,
            stats?.plays === 1 ? "Game played" : "Games played",
          ],
          ["coin", stats?.points, "Total game points"],
          ["shield", 4, "Teams in action"],
        ] as const
      ).map(([icon, value, label]) => (
        <div className="stat" key={label}>
          <Pixel name={icon} size={52} />
          <div>
            <strong>{format(value)}</strong>
            <span>{label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Portal({
  page,
  login,
  logout,
}: {
  page: PageName;
  login: string;
  logout: string;
}) {
  const [world, setWorld] = useState<World>();
  const [panel, setPanel] = useState<DialogName | null>(null);
  const [game, setGame] = useState(0);
  const [round, setRound] = useState<Round | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [board, setBoard] = useState("Teams");
  const [offset, setOffset] = useState(0);
  const [roster, setRoster] = useState<Player[]>();
  const [player, setPlayer] = useState<Player>();
  const [eventDay, setDay] = useState("All");
  const [code, setCode] = useState("");
  const [hasCode, setHasCode] = useState(false);
  const [guestPicture, setGuestPicture] = useState("");
  const [guest, setGuest] = useState([0, 0, 0]);
  const [activeTeam, setActiveTeam] = useState<number>();
  const [seen, setSeen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const mine = world?.mine;
  const teams = world?.teams ?? emptyTeams;
  const team = teams.find((t) => t.team === mine?.team);
  const available = !!mine && mine.credits > 0;
  const active = !!round && !result;
  const loading = useRef(0);
  const visible = panel !== null;
  const showError = (e: unknown) =>
    setError(e instanceof Error ? e.message : "Please try again.");
  async function refresh() {
    const n = ++loading.current;
    const response = await request<World>();
    if (n === loading.current) setWorld(response);
  }
  async function perform(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  }
  function open(name: DialogName | null) {
    if (
      active &&
      !window.confirm("Leave this round? Any credit used will stay spent.")
    )
      return;
    setPanel(name);
    setError("");
    setMessage("");
    setRound(null);
    setResult(null);
    if (name === "Notifications") {
      setSeen(true);
      localStorage.setItem("world-seen", "1");
    }
  }
  function select(i: number) {
    setGame(i);
    open("Round");
  }
  useEffect(() => {
    const restore = () => {
      const params = new URLSearchParams(location.search);
      const checkpoint =
        new URLSearchParams(location.hash.slice(1)).get("checkpoint") ||
        params.get("checkpoint") ||
        sessionStorage.getItem("world-poster");
      if (checkpoint) {
        sessionStorage.setItem("world-poster", checkpoint);
        setCode(checkpoint);
        setHasCode(true);
        if (page === "Home" && !params.has("join")) setPanel("Campus Quest");
      }
      if (params.has("join")) {
        location.replace(paths["My Profile"]);
        return;
      }
      if (params.has("checkpoint") || location.hash.startsWith("#checkpoint="))
        history.replaceState(null, "", location.pathname);
      if (page === "Leaderboards") {
        const teamId = params.get("team");
        if (teamId && /^\d+$/.test(teamId) && factions[Number(teamId)])
          setActiveTeam(Number(teamId));
        if (params.get("tab") === "individual") setBoard("Individual");
      }
      setSeen(localStorage.getItem("world-seen") === "1");
      const saved = localStorage.getItem(guestPictureKey);
      if (saved?.startsWith("data:image/png;base64,")) setGuestPicture(saved);
      setGuest(
        games.map((_, i) => Number(localStorage.getItem("best" + i) ?? 0)),
      );
    };
    const frame = requestAnimationFrame(restore);
    window.addEventListener("hashchange", restore);
    refresh().catch(showError);
    const sync = () => {
      if (!document.hidden) refresh().catch(() => {});
    };
    const interval = setInterval(sync, 60000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", restore);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [page]);
  useEffect(() => {
    const el = dialog.current;
    if (visible && !el?.open) el?.showModal();
    if (!visible) el?.close();
    if (el) el.scrollTop = 0;
    el?.querySelector("h2")?.focus({ preventScroll: true });
  }, [visible, panel]);

  function submitPlayer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    perform(async () => {
      await request({ action: "join", ...fields });
      await refresh();
      if (hasCode) open("Campus Quest");
      setMessage("You joined a faction! Your character and team are saved.");
    });
  }
  function start(credited: boolean) {
    perform(async () => {
      const next = mine
        ? await request<Round>({ action: "start", game, credited })
        : {
            id: "guest",
            game,
            credited: false,
            seed: Math.floor(Math.random() * 65535),
          };
      setRound(next);
      setResult(null);
      if (credited) refresh().catch(showError);
    });
  }
  async function finish(ticks: number, inputs: number[], raw: number) {
    if (!round) return;
    const local = { raw, points: raw * games[game].multiplier, official: 0 };
    setResult(local);
    if (round.id === "guest") {
      const next = guest.slice();
      next[game] = Math.max(raw, next[game]);
      setGuest(next);
      localStorage.setItem("best" + game, String(next[game]));
      return;
    }
    await perform(async () => {
      try {
        const saved = await request<Result>({
          action: "finish",
          id: round.id,
          ticks,
          inputs,
        });
        setResult(saved);
      } catch (e) {
        setResult(null);
        setRound(null);
        throw e;
      }
      await refresh();
    });
  }
  function redeem(id: string) {
    perform(async () => {
      await request({ action: "redeem", reward: id });
      await refresh();
      setMessage("Preview reward added to your inventory.");
    });
  }
  function unlock(e: FormEvent) {
    e.preventDefault();
    perform(async () => {
      await request({ action: "unlock", code });
      sessionStorage.removeItem("world-poster");
      setCode("");
      setHasCode(false);
      await refresh();
      setMessage(
        "Level unlocked. Credited rounds now count toward your next cap.",
      );
    });
  }
  function pageBoard(tab: string, index = 0) {
    setBoard(tab);
    setOffset(index);
    setRoster(undefined);
    if (tab === "My team" || index > 0)
      perform(async () => {
        const fresh = await request<World>(
          undefined,
          "?offset=" + index + (tab === "My team" ? "&mine=1" : ""),
        );
        setRoster(fresh.leaders);
      });
  }
  const profileAction = (
    <a className="btn green" href={paths["My Profile"]}>
      {mine ? "My profile" : "Join the game"}
    </a>
  );
  const navigation = nav.map(([label, icon]) => {
    const item = (
      <>
        <Pixel name={icon} size={23} />
        {label}
      </>
    );
    return label === "Play Games" ? (
      <button key={label} onClick={() => open(label)}>
        {item}
      </button>
    ) : (
      <a
        key={label}
        href={paths[label]}
        aria-current={page === label ? "page" : undefined}
      >
        {item}
      </a>
    );
  });
  function playerRow(p: Player) {
    return (
      <button
        className="row"
        key={p.handle}
        onClick={() => {
          setPlayer(p);
          open("Player");
        }}
      >
        <b data-rank={p.rank}>#{p.rank}</b>
        <Picture player={p} />
        <span>{p.name}</span>
        <strong>{format(p.score)}</strong>
        <Pixel name="arrow" size={12} />
      </button>
    );
  }
  function standings(compact = false) {
    const entries = compact
      ? world?.leaders.slice(0, 3)
      : (roster ?? (board === "My team" || offset ? [] : world?.leaders));
    const count = board === "My team" ? team?.members : world?.stats.players;
    return (
      <>
        <div className="tabs">
          {[
            "Individual",
            "Teams",
            ...(!compact && mine ? ["My team"] : []),
          ].map((t) => (
            <button
              key={t}
              disabled={busy}
              aria-pressed={board === t}
              onClick={() => pageBoard(t)}
            >
              {t}
            </button>
          ))}
        </div>
        {board === "Teams" ? (
          teams.map((t) => {
            const row = (
              <>
                <b data-rank={t.rank}>#{t.rank}</b>
                <Pixel name="face" team={t.team} />
                <span>{factions[t.team].name}</span>
                <strong>{format(t.score)}</strong>
                <Pixel name="arrow" size={12} />
              </>
            );
            return compact ? (
              <a
                className="row"
                key={t.team}
                href={paths.Leaderboards + "?team=" + t.team}
              >
                {row}
              </a>
            ) : (
              <details
                key={t.team}
                open={activeTeam === t.team}
                onToggle={(e) => {
                  if (e.currentTarget.open) setActiveTeam(t.team);
                  else if (activeTeam === t.team) setActiveTeam(undefined);
                }}
              >
                <summary className="row">{row}</summary>
                <p>
                  {factions[t.team].element} · {t.members}{" "}
                  {t.members === 1 ? "player" : "players"}
                </p>
                <p>{factions[t.team].lore}</p>
                <h3>Top contributors</h3>
                {t.top.length ? t.top.map(playerRow) : <p>No players yet.</p>}
              </details>
            );
          })
        ) : entries?.length ? (
          entries.map(playerRow)
        ) : (
          <p className="empty">
            {busy
              ? "Loading players…"
              : "No players yet. Join a faction to get on the board."}
          </p>
        )}
        {!compact && board !== "Teams" && !!count && count > 50 && (
          <div className="actions">
            <button
              className="btn"
              disabled={busy || !offset}
              onClick={() => pageBoard(board, offset - 50)}
            >
              Previous
            </button>
            <button
              className="btn"
              disabled={busy || offset + 50 >= count}
              onClick={() => pageBoard(board, offset + 50)}
            >
              Next
            </button>
          </div>
        )}
      </>
    );
  }
  function identity(p: Player) {
    const faction = teams.find((t) => t.team === p.team)!;
    return (
      <>
        <div className="identity">
          <Picture player={p} size={70} />
          <div>
            <h3>
              {p.name} <small>@{p.handle}</small>
            </h3>
            <p>{p.college}</p>
            <b style={{ color: colors[p.team] }}>
              {characters[p.team]} · {factions[p.team].name}
            </b>
          </div>
        </div>
        <div className="pair">
          <div>
            Official score{" "}
            <b>
              #{p.rank} · {format(p.score)}
            </b>
          </div>
          <div>
            Team score{" "}
            <b>
              #{faction.rank} · {format(faction.score)}
            </b>
          </div>
        </div>
      </>
    );
  }
  const myPicture = (size: number) => (
    <Picture
      player={mine}
      guest={world && !world.signedIn ? guestPicture : ""}
      size={size}
    />
  );
  function profile() {
    if (!world)
      return <p className="pagePanel slab">Loading your player profile…</p>;
    const editor = (
      <PictureEditor
        key={mine?.handle ?? "guest"}
        player={mine}
        guest={guestPicture}
        onChange={(value) => {
          if (!mine) setGuestPicture(value ?? "");
          else {
            setWorld((current) =>
              current?.mine
                ? { ...current, mine: { ...current.mine, avatar: value } }
                : current,
            );
            refresh().catch(showError);
          }
        }}
      />
    );
    if (!mine)
      return (
        <PageColumns
          side={
            <>
              <Title icon="cup">Practice bests</Title>
              <p>High scores on this device</p>
              {games.map((g, i) => (
                <div className="gameScore" key={g.name}>
                  <CardArt index={i} />
                  {g.name}
                  <b>{guest[i]}</b>
                </div>
              ))}
              <button className="btn green" onClick={() => open("Play Games")}>
                <Pixel name="play" size={20} />
                Play Games
              </button>
            </>
          }
        >
          <Title icon="shield">
            {world.signedIn ? "Create your player" : "Join a faction"}
          </Title>
          <p>
            Get a character and join one of four balanced factions. Your scores,
            credits and rewards stay with your account.
          </p>
          {world?.signedIn ? (
            <form onSubmit={submitPlayer}>
              <label>
                Player name
                <input
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={50}
                />
              </label>
              <label>
                Username
                <input
                  name="handle"
                  autoComplete="username"
                  required
                  pattern="[A-Za-z0-9_]{3,20}"
                  title="3–20 letters, digits or underscores"
                />
              </label>
              <label>
                College
                <input
                  name="college"
                  autoComplete="organization"
                  required
                  maxLength={100}
                />
              </label>
              <label>
                Phone (optional, private)
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={20}
                />
              </label>
              <p>
                Your name, username, college, team and competition results will
                be visible to other players.
              </p>
              <button disabled={busy} className="btn green">
                Create player
              </button>{" "}
              <a href={logout} target="_top">
                Sign out
              </a>
            </form>
          ) : (
            <a href={login} target="_top" className="btn green">
              Sign in with ChatGPT
            </a>
          )}
          {!world.signedIn ? (
            editor
          ) : (
            <p>You can add a profile picture after you create your player.</p>
          )}
        </PageColumns>
      );
    return (
      <PageColumns
        side={
          <>
            <Title icon="cup">Personal bests</Title>
            {games.map((g, i) => {
              const stat = mine.records.find((r) => r.game === i);
              return (
                <div className="gameScore" key={g.name}>
                  <CardArt index={i} />
                  <span>
                    {g.name}
                    <small>{stat?.attempts ?? 0} rounds</small>
                  </span>
                  <b>{stat?.best ?? 0}</b>
                </div>
              );
            })}
            <h3>Recent activity</h3>
            {mine.recent.length ? (
              mine.recent.map((r, i) => (
                <p key={i}>
                  {games[r.game].name} ·{" "}
                  {r.credited
                    ? "+" +
                      r.points +
                      " game points · +" +
                      r.official +
                      " official"
                    : "+" + r.points + " showcase"}
                </p>
              ))
            ) : (
              <p>Play a round to start your history.</p>
            )}
            <h3>Inventory</h3>
            {mine.inventory.length ? (
              mine.inventory.map((id) => (
                <p key={id}>
                  {rewards.find((r) => r.id === id)?.name} · Preview
                </p>
              ))
            ) : (
              <p>No rewards redeemed yet.</p>
            )}
            <h3>Achievements</h3>
            <p>
              Faction member{mine.level > 0 ? " · Campus explorer" : ""}
              {mine.records.length === games.length
                ? " · Arcade all-rounder"
                : ""}
              {mine.wallet > 0 ? " · Point collector" : ""}
            </p>
          </>
        }
      >
        {identity(mine)}
        <div className="pair">
          <div>
            Credits <b>{mine.credits}</b>
          </div>
          <div>
            Game points <b>{format(mine.wallet)}</b>
          </div>
          <div>
            Showcase <b>{format(mine.showcase)}</b>
          </div>
          <div>
            Quest level{" "}
            <b>
              {mine.level} / {caps.length - 1}
            </b>
          </div>
        </div>
        <div className="actions">
          <button className="btn green" onClick={() => open("Campus Quest")}>
            Level progress
          </button>
          <a className="btn" href={paths["Game Store"]}>
            Game Store
          </a>
        </div>
        {editor}
        <h3>Private contact</h3>
        <p>
          {mine.email} {mine.phone}
        </p>
        <a href={logout} target="_top">
          Sign out
        </a>
      </PageColumns>
    );
  }
  function quest() {
    const level = mine?.level ?? 0,
      cap = caps[level];
    const ready = !cap || (mine?.score ?? 0) >= cap;
    return (
      <>
        <div className="art art3 banner" />
        <h3>
          Level {level} of {caps.length - 1}
        </h3>
        <div className="levels">
          {caps.slice(1).map((v, i) => (
            <span key={v} className={level > i ? "done" : ""}>
              {i + 1}
            </span>
          ))}
        </div>
        {!!cap && (
          <>
            <p>
              {format(mine?.score)} / {format(cap)} official points
            </p>
            <progress value={mine?.score} max={cap} />
          </>
        )}
        {level === caps.length - 1 ? (
          <p>All campus levels unlocked.</p>
        ) : (
          <>
            <p>
              {ready
                ? "Scan the level " +
                  (level + 1) +
                  " poster with your phone camera and open the link, or enter the code below."
                : "Reach this level’s cap before scanning the next poster."}{" "}
              Each unlock is permanent across all games.
            </p>
            {world?.demoPosters && (
              <p className="notice">Preview poster code · DEMO-{level + 1}</p>
            )}
            {!mine ? (
              profileAction
            ) : world?.questReady ? (
              <form onSubmit={unlock}>
                <label>
                  Poster code
                  <input
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    maxLength={150}
                  />
                </label>
                <button className="btn green" disabled={busy || !ready}>
                  Unlock level {level + 1}
                </button>
              </form>
            ) : (
              <p>Posters will be available at the festival.</p>
            )}
          </>
        )}
      </>
    );
  }
  function store() {
    return (
      <section className="slab pagePanel">
        <div className="storeBalance">
          <Title icon="coin">{format(mine?.wallet ?? 0)} game points</Title>
          {profileAction}
        </div>
        <p>
          {world?.preview
            ? "Preview rewards use test points only. They have no cash value and cannot be used for entry."
            : "Rewards and payment options will be announced by Yuvaan."}
        </p>
        <div className="rewardsGrid">
          {rewards.map((r) => (
            <div key={r.id} className="storeitem">
              <Pixel name={r.icon} size={58} />
              <span>
                {r.name}
                <small>{r.price} points</small>
              </span>
              <button
                disabled={
                  !world?.preview ||
                  busy ||
                  !mine ||
                  mine.wallet < r.price ||
                  mine.inventory.includes(r.id)
                }
                className="btn"
                onClick={() => redeem(r.id)}
              >
                {mine?.inventory.includes(r.id) ? "Owned" : "Redeem"}
              </button>
            </div>
          ))}
        </div>
        <details>
          <summary>Festival merchandise</summary>
          {merch.map((m) => (
            <p key={m.id}>
              {m.name} · {m.price} · {m.availability}
            </p>
          ))}
          <a href={fest + "/merchandise"}>Festival shop ↗</a>
        </details>
      </section>
    );
  }
  function tickets() {
    return (
      <PageColumns
        side={
          <>
            <Title icon="ticket">Tickets</Title>
            <p>
              Check the festival pages for registrations. Main-day ticket sales
              and emailed QR passes are pending confirmation.
            </p>
            <a href={fest + "/schedule"} className="btn green">
              Full festival schedule ↗
            </a>
          </>
        }
      >
        <Title icon="map">Festival events</Title>
        <div className="tabs">
          {["All", "Day 1", "Day 2", "Day 3"].map((day) => (
            <button
              key={day}
              aria-pressed={eventDay === day}
              onClick={() => setDay(day)}
            >
              {day}
            </button>
          ))}
        </div>
        {events
          .filter((e) => eventDay === "All" || e.day === eventDay)
          .map((e) => (
            <details key={e.id}>
              <summary>
                {e.title}
                <small>
                  {e.day} · {e.time}
                </small>
              </summary>
              <p>
                {e.venue} · {e.teamSize}
              </p>
              <p>{e.description}</p>
              <a href={fest + "/events/" + e.slug}>
                View event and registration ↗
              </a>
            </details>
          ))}
      </PageColumns>
    );
  }
  function play() {
    if (active) return <Arcade round={round!} finish={finish} />;
    return (
      <>
        <div className={"art banner art" + game} />
        {result && (
          <div className="result" role="status">
            <h3>Score · {result.raw}</h3>
            <p>
              {busy
                ? "Saving round…"
                : round?.credited
                  ? "+" +
                    format(result.points) +
                    " game points · +" +
                    format(result.official) +
                    " official points"
                  : format(result.points) +
                    " showcase points" +
                    (!mine ? " · Best " + guest[game] + " on this device" : "")}
            </p>
          </div>
        )}
        <p>{games[game].description}</p>
        <p>
          {games[game].multiplier}× multiplier ·{" "}
          {mine
            ? mine.credits + " credits available"
            : "Practice for free or join a team to earn points."}
        </p>
        {mine && (!mine.level || mine.score >= caps[mine.level]) && (
          <p>
            Credited rounds earn store points only until you unlock another
            level.
          </p>
        )}
        <div className="actions">
          <button
            disabled={busy}
            className={"btn " + (!mine ? "green" : "")}
            onClick={() => start(false)}
          >
            {result ? "Practice again" : "Practice"}
          </button>
          {mine ? (
            <button
              className="btn green"
              disabled={busy || !available}
              onClick={() => start(true)}
            >
              Play · 1 credit
            </button>
          ) : (
            profileAction
          )}
        </div>
        <button className="textBtn" onClick={() => open("Play Games")}>
          All games
        </button>
      </>
    );
  }
  function contents(section: DialogName | PageName) {
    switch (section) {
      case "Menu":
        return (
          <div className="mobile-nav">
            {navigation}
            <a
              href={paths["My Profile"]}
              aria-current={page === "My Profile" ? "page" : undefined}
            >
              {myPicture(23)}
              My Profile
            </a>
          </div>
        );
      case "Play Games":
        return (
          <>
            <Tiles select={select} />
            <p>
              Practice as often as you like. A credited round costs one credit
              and earns game points.
            </p>
            {!mine && profileAction}
          </>
        );
      case "Round":
        return play();
      case "My Profile":
        return profile();
      case "Player":
        return (
          player && (
            <>
              {identity(player)}
              {page === "Leaderboards" ? (
                <button className="btn" onClick={() => open(null)}>
                  Back to rankings
                </button>
              ) : (
                <a
                  className="btn"
                  href={paths.Leaderboards + "?tab=individual"}
                >
                  Back to rankings
                </a>
              )}
            </>
          )
        );
      case "Leaderboards":
        return (
          <PageColumns
            side={
              <>
                <Title icon="shield">
                  {mine ? "Your standing" : "Competition"}
                </Title>
                <div className="pair">
                  <div>
                    {mine ? "Your rank" : "Players"}
                    <b>
                      {mine ? "#" + mine.rank : format(world?.stats.players)}
                    </b>
                  </div>
                  <div>
                    {mine ? "Official points" : "Games played"}
                    <b>{format(mine?.score ?? world?.stats.plays)}</b>
                  </div>
                </div>
                <p>
                  Ranks use official competition points. Open a faction to see
                  its top three players.
                </p>
                {profileAction}
                <a className="helpLink" href={paths["Rules & Help"]}>
                  How scoring works <Pixel name="arrow" size={13} />
                </a>
              </>
            }
          >
            <Title icon="cup">Rankings</Title>
            {standings()}
          </PageColumns>
        );
      case "Campus Quest":
        return quest();
      case "Events & Tickets":
        return tickets();
      case "Game Store":
        return store();
      case "Notifications":
        return (
          <>
            <h3>Yuvaan 2027 · IIIT Guwahati</h3>
            <p>
              {world?.preview
                ? "The Game World is in preview. Competition settings, rewards and prizes are provisional."
                : "Check the festival site for announcements and the latest programme."}
            </p>
            {mine && (
              <p>
                {mine.credits} credits available · {mine.inventory.length}{" "}
                inventory items
              </p>
            )}
            <a className="btn" href={paths["Events & Tickets"]}>
              Events & Tickets
            </a>
          </>
        );
      case "Rules & Help":
        return (
          <PageColumns
            side={
              <>
                <Title icon="star">Multipliers</Title>
                {games.map((g, i) => (
                  <div key={g.name} className="gameScore">
                    <CardArt index={i} />
                    {g.name}
                    <b>×{g.multiplier}</b>
                  </div>
                ))}
                <button className="btn" onClick={() => open("Campus Quest")}>
                  <Pixel name="map" size={24} />
                  Campus Quest
                </button>
              </>
            }
          >
            <Title icon="book">How to play</Title>
            <h3>1. Join a faction</h3>
            <p>
              Create a profile to receive a random character on one of the
              smallest teams. Your character determines your faction.
            </p>
            <h3>2. Play and earn</h3>
            <p>
              Get {DAILY} credits each day from launch, including days before
              you join. Unused credits roll over at midnight in India. One
              credit starts one round, even if you leave early. Free practice
              only earns showcase points.
            </p>
            <p>Each credited score earns game points for the store.</p>
            <h3>3. Unlock the campus quest</h3>
            <p>
              Scan the first QR poster to start earning official points. Every
              credited attempt then adds to your individual and team totals up
              to your level cap. Reach it and scan the next poster. Store points
              are independent.
            </p>
            <p>Preview caps · {caps.slice(1).map(format).join(" / ")}.</p>
            <h3>4. Compete and redeem</h3>
            <p>
              Spend game points in the store. Proposed prizes include cash for
              the top three players and merchandise or swag for the top three
              teams. Final rules and prizes await confirmation.
            </p>
            <div className="actions">
              <button className="btn green" onClick={() => open("Play Games")}>
                Play Games
              </button>
              <a href={fest + "/contact"}>Contact Yuvaan ↗</a>
            </div>
          </PageColumns>
        );
    }
  }
  const header = (
    <header className="top">
      <div className="wrap bar">
        <a
          className="brand"
          href={intro}
          aria-label="Yuvaan 2027 festival intro"
        >
          <Pixel name="cube" size={55} />
          <span>
            YUVAAN <em>2027</em>
            <small>The Game World</small>
          </span>
        </a>
        <nav aria-label="Main">{navigation}</nav>
        <div className="tools">
          <button
            className="bell"
            aria-label="Notifications"
            onClick={() => open("Notifications")}
          >
            <Pixel name="bell" size={27} />
            {!seen && <i />}
          </button>
          <a
            className="avatar"
            aria-label="My Profile"
            aria-current={page === "My Profile" ? "page" : undefined}
            href={paths["My Profile"]}
          >
            {myPicture(36)}
            <Pixel name="down" size={16} />
          </a>
          <button
            aria-label="Menu"
            className="burger"
            onClick={() => open("Menu")}
          >
            <Pixel name="menu" size={24} />
          </button>
        </div>
      </div>
    </header>
  );
  const content =
    page === "Home" ? (
      <main>
        <section className="hero">
          <div className="scene" />
          <div aria-hidden className="sparks">
            {Array.from({ length: 15 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 41) % 99) + "%",
                  bottom: ((i * 19) % 43) + "%",
                  animationDelay: -i * 1.75 + "s",
                }}
              />
            ))}
          </div>
          <div className="wrap hero-inner">
            <div className="eyebrow">
              <Pixel name="star" size={23} /> YUVAAN 2027 <i /> IIIT GUWAHATI
            </div>
            <h1 aria-label="The Game World">
              <span>THE GAME</span> <span>WORLD</span>
            </h1>
            <p className="motto">
              Play <i /> Earn <i /> Compete <i /> Redeem
            </p>
            <div className="actions">
              <button className="btn green" onClick={() => open("Play Games")}>
                <Pixel name="play" size={26} />
                Play Now
              </button>
              <a className="btn" href={paths["Rules & Help"]}>
                <Pixel name="book" size={26} />
                How to Play
              </a>
            </div>
          </div>
        </section>
        <div className="wrap dashboard">
          <Stats stats={world?.stats} />
          {!visible && error && (
            <p className="notice" role="alert">
              {error} <button onClick={() => perform(refresh)}>Retry</button>
            </p>
          )}
          <div className="panels">
            <section className="slab games">
              <button className="panelTitle" onClick={() => open("Play Games")}>
                <Title icon="sword">Play Games</Title>
                <Pixel name="arrow" size={18} />
              </button>
              <Tiles select={select} />
            </section>
            <section className="slab campus">
              <button
                className="panelTitle"
                onClick={() => open("Campus Quest")}
              >
                <Title icon="map">Campus Quest</Title>
                <Pixel name="arrow" size={18} />
              </button>
              <button className="quest" onClick={() => open("Campus Quest")}>
                <CardArt index={3} />
                <span className="questlabel">
                  <span>Explore Quest</span> <Pixel name="arrow" size={16} />
                </span>
              </button>
            </section>
            <section className="slab leaders">
              <a
                className="panelTitle"
                href={
                  paths.Leaderboards +
                  (board === "Individual" ? "?tab=individual" : "")
                }
              >
                <Title icon="cup">Leaderboards</Title>
                <Pixel name="arrow" size={18} />
              </a>
              {standings(true)}
            </section>
          </div>
          <div className="shortcuts">
            {links.map(([label, icon, hint]) => (
              <a className="slab" key={label} href={paths[label]}>
                {icon === "face" ? (
                  myPicture(40)
                ) : (
                  <Pixel name={icon} size={40} />
                )}
                <span>
                  {label}
                  <small>{hint}</small>
                </span>
                <Pixel name="arrow" size={16} />
              </a>
            ))}
          </div>
        </div>
      </main>
    ) : (
      <main className="worldPage">
        <div className="pageBanner">
          <div className="wrap">
            <a href={paths.Home} className="backLink">
              <Pixel name="arrow" size={14} /> Game World
            </a>
            <h1>
              <span>{page}</span>
            </h1>
          </div>
        </div>
        <div className="wrap pageBody">
          {!visible && (error || message) && (
            <p className="notice" role="status">
              {error || message}{" "}
              {error && !world && (
                <button onClick={() => perform(refresh)}>Retry</button>
              )}
            </p>
          )}
          {contents(page)}
        </div>
      </main>
    );
  return (
    <>
      {header}
      {content}
      <footer className="wrap">
        <a href={intro}>Yuvaan 2027 · IIIT Guwahati ↗</a>
        <a href={fest + "/sponsors"}>
          Festival sponsors <Pixel name="external" size={14} />
        </a>
      </footer>
      <dialog
        ref={dialog}
        className="slab"
        aria-labelledby="heading"
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) open(null);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget && !busy && !active) open(null);
        }}
      >
        <div className="inside">
          <div className="dialogtop">
            <h2 id="heading" tabIndex={-1}>
              {panel === "Round" ? games[game].name : panel}
            </h2>
            <button
              className="close"
              aria-label="Close"
              disabled={busy}
              onClick={() => open(null)}
            >
              <X />
            </button>
          </div>
          {panel && contents(panel)}
          {(error || message) && (
            <div className="notice" role="status">
              {error || message}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
