"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import {
  useState,
  useRef,
  useEffect,
  useMemo,
} from "react";

import type { CSSProperties, MouseEvent } from "react";

import { useItems, usePage } from "@/components/content/ContentProvider";
import { SCHEDULE_LIST } from "@/lib/data/schedule";
import styles from "./race-schedule.module.css";

const RaceTrackScene = dynamic(
  () => import("../../components/schedule/RaceTrack"),
  {
    ssr: false,
    loading: () => (
      <div className={styles.trackLoading}>
        Loading the track
      </div>
    ),
  }
);

type KachowEffect = {
  x: number;
  y: number;
  id: number;
};

const sectorColors = [
  "#d9362b",
  "#f4b942",
  "#4a9188",
  "#6499b3",
];

const tracks: Record<number, string> = {
  1: "pond",
  2: "hostel",
};

const trackNames: Record<number, string> = {
  1: "Pond Circuit",
  2: "Hostel Circuit",
};

const isSet = (value?: string) => Boolean(value) && !/^(tbd|tba|to be announced)$/i.test(value ?? "");

const festivalDays = [1, 2] as const;

export default function SchedulePage() {
  const [activeDay, setActiveDay] = useState<1 | 2>(1);

  const [selectedByDay, setSelectedByDay] = useState<
    Record<number, number>
  >({
    1: 0,
    2: 0,
  });

  const [kachow, setKachow] = useState<KachowEffect | null>(
    null
  );

  const kachowId = useRef(0);

  const kachowTimeout = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const text = usePage("schedule");
  const slots = useItems("schedule", SCHEDULE_LIST);
  const schedule = useMemo(() => Object.fromEntries(festivalDays.map((day) => [
    day, slots.filter((slot) => Number(slot.day) === day).map((slot, index) => ({ ...slot, id: day * 100 + index })),
  ])), [slots]);
  const dayLabels: Record<number, string> = { 1: text.day1, 2: text.day2 };
  const events = schedule[activeDay] ?? [];

  const rawSelectedEvent = selectedByDay[activeDay] ?? 0;

  const selectedEvent = events.length
    ? Math.max(0, Math.min(rawSelectedEvent, events.length - 1))
    : 0;

  const currentEvent = events[selectedEvent];

  const totalEvents = festivalDays.reduce(
    (sum, day) => sum + (schedule[day]?.length ?? 0),
    0
  );

  const announced = slots.some((slot) => isSet(slot.title));

  const eventPosition =
    (activeDay === 2 ? (schedule[1]?.length ?? 0) : 0) +
    selectedEvent +
    1;

  const facts = ([["Time", currentEvent?.time], ["Where", currentEvent?.venue], ["Type", currentEvent?.category]] as const).filter(([, value]) => isSet(value));

  const handleEventChange = (index: number) => {
    if (!events.length) return;
    const nextIndex = Math.max(0, Math.min(index, events.length - 1));
    setSelectedByDay((prev) => ({
      ...prev,
      [activeDay]: nextIndex,
    }));
  };

  const choose = (day: 1 | 2, index: number) => {
    setActiveDay(day);
    setSelectedByDay((prev) => ({ ...prev, [day]: index }));
  };

  const handleKachow = (
    event: MouseEvent<HTMLElement>
  ) => {
    const id = ++kachowId.current;

    setKachow({
      x: event.clientX,
      y: event.clientY,
      id,
    });

    if (kachowTimeout.current) {
      clearTimeout(kachowTimeout.current);
    }

    kachowTimeout.current = setTimeout(() => {
      setKachow(null);
    }, 700);
  };

  useEffect(() => {
    return () => {
      if (kachowTimeout.current) {
        clearTimeout(kachowTimeout.current);
      }
    };
  }, []);

  return (
    <div
      className={styles.page}
      onClickCapture={handleKachow}
    >

      {kachow && (
        <div
          key={kachow.id}
          className={styles.kachowBurst}
          style={
            {
              left: kachow.x,
              top: kachow.y,
            } as CSSProperties
          }
          aria-hidden="true"
        >
          <span className={styles.kachowStars}>✦</span>
          <span className={styles.kachowText}>KACHOW!</span>
                  </div>
      )}

      <header className={styles.masthead}>
        <div className={styles.mastheadText} data-open="title">
          <h1>{text.title} <span>{text.titleAccent}</span></h1>
          <p>{text.eyebrow}. {announced ? `Two days, two circuits, ${totalEvents} events around campus.` : "Two days, two circuits. Events will be announced soon."}</p>
        </div>
        <i className={styles.mastheadFloor} aria-hidden="true" />
        <Image src="/doc-hudson.webp" alt="" width={881} height={463} priority draggable={false} className={styles.mastheadCar} data-open="slide" />
      </header>

      <section className={styles.circuit} data-rise="" aria-labelledby="track-title">
        <div className={styles.circuitBar}>
          <div className={styles.dayTabs}>
            {festivalDays.map((day) => (
              <button key={day} type="button" aria-pressed={activeDay === day} className={styles.dayTab} onClick={() => setActiveDay(day)}>
                <b aria-hidden="true">{day}</b>
                <span><strong>{dayLabels[day]}</strong><small>Day {day}, {trackNames[day]}</small></span>
              </button>
            ))}
          </div>
          <h2 id="track-title">{text.trackTitle}</h2>
        </div>
        <div className={styles.trackContainer}>
          <RaceTrackScene
            circuit={tracks[activeDay]}
            events={events}
            selectedEvent={selectedEvent}
            onEventChange={handleEventChange}
          />
        </div>
      </section>

      <section className={styles.programme}>
        <article className={styles.pitBoard} data-rise="" style={{ "--sector-color": sectorColors[selectedEvent % 4] } as CSSProperties}>
          <header>
            <b>{selectedEvent + 1}</b>
            <span>{dayLabels[activeDay]}<small>Event {currentEvent ? eventPosition : 0} of {totalEvents}</small></span>
          </header>
          <h2>{isSet(currentEvent?.title) ? currentEvent?.title : "To be announced"}</h2>
          <p>{currentEvent?.description ?? "Event details will be announced soon."}</p>
          {facts.length > 0 && (
            <dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          )}
        </article>

        <div className={styles.timing} data-open={announced}>
          {festivalDays.map((day) => (
            <section key={day} data-rise="" aria-label={dayLabels[day]}>
              <h2><span>{dayLabels[day]}</span> Day {day}</h2>
              <ol>
                {(schedule[day] ?? []).map((event, index) => {
                  const chosen = day === activeDay && index === selectedEvent;
                  return (
                    <li key={event.id}>
                      <button type="button" aria-pressed={chosen} style={{ "--sector-color": sectorColors[index % 4] } as CSSProperties} onClick={() => choose(day, index)}>
                        <b>{index + 1}</b>
                        <span>
                          <strong>{isSet(event.title) ? event.title : "To be announced"}</strong>
                          {isSet(event.venue) && <small>{event.venue}</small>}
                        </span>
                        {isSet(event.time) && <time>{event.time}</time>}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      </section>

      <footer className={styles.finish}>
        <p data-rise="">{text.closing}</p>
        <small>Lightning McQueen model by <a href="https://sketchfab.com/3d-models/lightning-mcqueen-3d-model-1f857d2ab3244eeaa319ca6b3ddde7b0" target="_blank" rel="noreferrer">Tri.Core.Teamworks</a>, CC BY 4.0</small>
        <Image data-rise="" src="/mater.webp" alt="" width={1199} height={1280} sizes="(max-width: 768px) 200px, 340px" draggable={false} />
      </footer>
    </div>
  );
}