"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useItems, usePage } from "@/components/content/ContentProvider";
import { calm } from "@/components/effects/touchFeedback";
import { FEST_HEADS, MEMBER_LIST, TEAM_LIST, type MemberEntry, type TeamEntry } from "@/lib/data/team";
import { BoardArt } from "./BoardArt";
import { Breakout } from "./Breakout";
import { levelOf, peopleOf, themeOf } from "./boardThemes";
import b from "./boards.module.css";
import s from "./command.module.css";

type Spot = { x: number; y: number; w: number };
type Open = { team: TeamEntry; from: Spot; key: number };

const HEX = [[-.5, 0], [-.25, -.433], [.25, -.433], [.5, 0], [.25, .433], [-.25, .433]];

const vars = (values: Record<string, string | number>) => values as CSSProperties;
const breakable = (name: string) => name.replaceAll("/", "/\u200b");
const initials = (name: string) => name.split(/\s+/).map((word) => word[0]).filter((letter) => /\p{L}/u.test(letter ?? "")).slice(0, 2).join("");
const hexAt = ({ x, y }: Spot, w: number) => `polygon(${HEX.map(([hx, hy]) => `${x + hx * w}px ${y + hy * w}px`).join(", ")})`;
const spotOf = (element: Element): Spot => {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2, w: box.width };
};

function useGrow(from: Spot, onOpened: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const full = useCallback(() => {
    const reach = Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y));
    return hexAt(from, (reach / .433) * 1.02);
  }, [from]);

  useLayoutEffect(() => {
    if (!ref.current || calm()) { onOpened(); return; }
    const motion = ref.current.animate({ clipPath: [hexAt(from, from.w), full()] }, { duration: 950, easing: "cubic-bezier(.65, 0, .2, 1)" });
    motion.onfinish = onOpened;
    return () => motion.cancel();
  }, [from, full, onOpened]);

  const shrink = useCallback((done: () => void) => {
    if (!ref.current || calm()) { done(); return; }
    ref.current.animate({ clipPath: [full(), hexAt(from, from.w)] }, { duration: 620, easing: "cubic-bezier(.6, 0, .2, 1)", fill: "forwards" }).onfinish = done;
  }, [from, full]);
  return { ref, shrink };
}

function Face({ person }: { person: MemberEntry }) {
  return <span className={b.face} aria-hidden="true">{person.photo ? <img src={person.photo} alt="" loading="lazy" decoding="async" /> : initials(person.name)}</span>;
}

function Person({ person, index }: { person: MemberEntry; index: number }) {
  return (
    <li className={b.person} style={vars({ "--i": index })}>
      <span className={b.count} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      <Face person={person} />
      <span className={b.words}>
        <strong>{person.name}</strong>
        {person.alias && <em>{person.alias}</em>}
        <span>{person.role}</span>
        {person.character && <span>{person.character}</span>}
      </span>
    </li>
  );
}

function Crew({ title, people, small }: { title: string; people: MemberEntry[]; small?: boolean }) {
  if (people.length === 0) return null;
  return (
    <section className={b.crew} data-small={small || undefined} aria-label={title}>
      <h3>{title} <span>{people.length}</span></h3>
      <ul>
        {people.map((person) => (
          <li key={person.id}>
            <Face person={person} />
            <span className={b.label}>
              <strong>{person.name}</strong>
              <span>{[person.role, person.alias, person.character].filter(Boolean).join(", ")}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Clock() {
  const [time, setTime] = useState<[number, number] | null>(null);
  useEffect(() => {
    const tick = () => { const now = new Date(); setTime([now.getHours() * 30 + now.getMinutes() / 2, now.getMinutes() * 6]); };
    const first = requestAnimationFrame(tick);
    const timer = setInterval(tick, 20000);
    return () => { cancelAnimationFrame(first); clearInterval(timer); };
  }, []);
  return (
    <li className={b.clock} aria-hidden="true">
      <i style={{ rotate: `${time ? time[0] + 720 : 0}deg` }} />
      <i style={{ rotate: `${time ? time[1] + 2160 : 0}deg` }} />
    </li>
  );
}

function Board({ open, people, next, onOpened, onClosed, onNext }: {
  open: Open; people: MemberEntry[]; next?: TeamEntry; onOpened: (key: number) => void; onClosed: () => void; onNext: (team: TeamEntry, from: Spot) => void;
}) {
  const { team, from, key } = open;
  const theme = themeOf(team);
  const heads = people.filter((person) => levelOf(person) === "Head");
  const { ref, shrink } = useGrow(from, useCallback(() => onOpened(key), [key, onOpened]));
  const close = useRef<HTMLButtonElement>(null);
  const leaving = useRef(false);
  const leave = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    shrink(onClosed);
  }, [onClosed, shrink]);

  useEffect(() => {
    close.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") leave();
      if (event.key !== "Tab" || !ref.current) return;
      const stops = [...ref.current.querySelectorAll<HTMLElement>("button")];
      const at = stops.indexOf(document.activeElement as HTMLElement);
      event.preventDefault();
      stops[(at + (event.shiftKey ? -1 : 1) + stops.length) % stops.length]?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [leave, ref]);

  return (
    <div ref={ref} className={b.board} data-board={theme} role="dialog" aria-modal="true" aria-labelledby={`board-${team.id}`} style={vars({ "--team": team.color, "--accent": team.accent })}>
      <button ref={close} type="button" className={b.close} onClick={leave} aria-label="Close team board"><i /></button>
      <div className={b.scroll}>
        <div className={b.backdrop}><BoardArt theme={theme} className={b.art} /></div>
        {theme === "screens" && <div className={b.doors} aria-hidden="true"><i /><i /></div>}
        <div className={b.inside}>
          <header className={b.head}>
            {team.id === FEST_HEADS.id
              ? <Image className={b.unit} src="/team/statue-front.webp" alt="" width={1296} height={981} sizes="46vw" />
              : <span className={b.symbol} aria-hidden="true">{team.symbol}</span>}
            <h2 id={`board-${team.id}`} style={vars({ "--word": Math.max(...team.name.split(/[\s/]+/).map((word) => word.length)) })}>{breakable(team.name)}</h2>
            {team.faction && <p className={b.faction}>{team.faction}</p>}
            <p className={b.about}>{team.description}</p>
          </header>
          {people.length === 0 && <p className={b.empty}>Members to be announced</p>}
          {heads.length > 0 && <ul className={b.people} data-many={heads.length > 4 || undefined}>{heads.map((person, index) => <Person key={person.id} person={person} index={index} />)}{theme === "mats" && Array.from({ length: Math.max(0, 4 - heads.length) }, (_, i) => <li key={i} className={`${b.person} ${b.spare}`} aria-hidden="true" />)}{theme === "mats" && <Clock />}</ul>}
          <Crew title="Core team" people={people.filter((person) => levelOf(person) === "Core")} />
          <Crew small title="Juniors" people={people.filter((person) => levelOf(person) === "Junior")} />
          {next && <button type="button" className={b.next} onClick={(event) => onNext(next, { ...spotOf(event.currentTarget), w: 60 })}>Next: {next.name}</button>}
        </div>
      </div>
    </div>
  );
}

export function TeamCommand({ fonts }: { fonts: string }) {
  const text = usePage("team");
  const teams = useItems("teams", TEAM_LIST);
  const members = useItems("members", MEMBER_LIST);
  const heads = teams.find((team) => team.id === FEST_HEADS.id);
  const others = teams.filter((team) => team.id !== FEST_HEADS.id);
  const order = heads ? [heads, ...others] : others;
  const [boards, setBoards] = useState<Open[]>([]);
  const opener = useRef<HTMLElement | null>(null);
  const keys = useRef(0);
  const showing = boards.length > 0;

  const show = (team: TeamEntry, from: Spot) => {
    keys.current += 1;
    const key = keys.current;
    setBoards((now) => [...now, { team, from, key }]);
  };
  const settle = useCallback((key: number) => setBoards((now) => now.filter((board) => board.key >= key)), []);
  const closeAll = useCallback(() => {
    setBoards([]);
    opener.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!showing) return;
    const page = document.documentElement;
    const before = page.style.overflow;
    page.style.overflow = "hidden";
    return () => { page.style.overflow = before; };
  }, [showing]);

  return (
    <div className={`${fonts} ${s.page}`}>
      <div className={s.panel}>
        <header className={s.title} data-open="title">
          <p className={s.eyebrow}>{text.eyebrow}</p>
          <h1>{text.title} <span>{text.titleAccent}</span></h1>
          <p className={s.lead}>{text.intro}</p>
        </header>
        <ul className={s.teams}>
          {order.map((team, index) => {
            const count = peopleOf(team, members).length;
            return (
              <li key={team.id} style={vars({ "--i": index })}>
                <button
                  type="button" className={s.team} aria-label={`Open ${team.name}`}
                  onClick={(event) => { opener.current = event.currentTarget; show(team, spotOf(event.currentTarget.firstElementChild ?? event.currentTarget)); }}
                >
                  <span className={s.hex}><BoardArt theme={themeOf(team)} className={s.art} /></span>
                  <strong>{breakable(team.name.replace(/ team$/i, ""))}</strong>
                  {count > 0 && <span className={s.count}>{count} {count === 1 ? "member" : "members"}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={s.scene}>
        <div className={s.pool} aria-hidden="true" />
        <Breakout className={s.breakout} />
        <a className={s.credit} href="https://commons.wikimedia.org/w/index.php?curid=82032937" target="_blank" rel="noreferrer">Unit-01 photo: Fayhoo, CC BY-SA 3.0, edited</a>
      </div>

      {showing && createPortal(
        <div className={fonts}>
          {boards.map((open) => {
            const next = order[(order.findIndex((team) => team.id === open.team.id) + 1) % order.length];
            return <Board key={open.key} open={open} people={peopleOf(open.team, members)} next={order.length > 1 ? next : undefined} onOpened={settle} onClosed={closeAll} onNext={show} />;
          })}
        </div>, document.body)}
    </div>
  );
}
