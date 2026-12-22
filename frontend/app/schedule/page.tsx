"use client";

import dynamic from "next/dynamic";
import {
  useState,
  useRef,
  useEffect,
} from "react";

import type { CSSProperties, MouseEvent } from "react";

import styles from "./race-schedule.module.css";

const RaceTrackScene = dynamic(
  () => import("../../components/schedule/RaceTrack"),
  {
    ssr: false,
    loading: () => (
      <div className={styles.trackLoading}>
        PREPARING THE CIRCUIT...
      </div>
    ),
  }
);

type Event = {
  id: number;
  title: string;
  time: string;
  venue: string;
  category: string;
  description: string;
};

type KachowEffect = {
  x: number;
  y: number;
  id: number;
};

const schedule: Record<number, Event[]> = {
  1: [
    {
      id: 1,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
    {
      id: 2,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
    {
      id: 3,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
    {
      id: 4,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
  ],

  2: [
    {
      id: 5,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
    {
      id: 6,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
    {
      id: 7,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
    {
      id: 8,
      title: "To Be Announced",
      time: "TBD",
      venue: "TBD",
      category: "TBD",
      description: "Event details, timings, and venue will be announced soon.",
    },
  ],
};

const sectorColors = [
  "#d9362b",
  "#f4b942",
  "#4a9188",
  "#6499b3",
];

const tracks: Record<number, string> = {
  1: "monza",
  2: "spa",
};

const trackNames: Record<number, string> = {
  1: "MONZA",
  2: "SPA-FRANCORCHAMPS",
};

const dayLabels: Record<number, string> = {
  1: "SATURDAY",
  2: "SUNDAY",
};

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

  const eventPosition =
    (activeDay === 2 ? (schedule[1]?.length ?? 0) : 0) +
    selectedEvent +
    1;

  const handleEventChange = (index: number) => {
    if (!events.length) return;
    const nextIndex = Math.max(0, Math.min(index, events.length - 1));
    setSelectedByDay((prev) => ({
      ...prev,
      [activeDay]: nextIndex,
    }));
  };

  const handleDayChange = (day: 1 | 2) => {
    setActiveDay(day);
  };

  // Comic-book KACHOW effect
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
      {/* BACKGROUND CHARACTERS */}

      <div
        className={styles.characterBackgrounds}
        aria-hidden="true"
      >
        <img
          src="/mater.png"
          alt=""
          className={styles.materBackground}
          draggable={false}
          sizes="(max-width: 768px) 50vw, 25vw"
        />

        <img
          src="/doc-hudson.webp"
          alt=""
          className={styles.docBackground}
          draggable={false}
        />
      </div>

      {/* KACHOW EFFECT */}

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
          <span className={styles.kachowSubtext}>SPEED!</span>
        </div>
      )}

      {/* PAGE HEADING */}

      <header className={styles.pageHeader}>
        <span className={styles.eyebrow}>
          YUVAAN 2027
        </span>

        <h1 className={styles.pageTitle}>
          OFFICIAL <span>SCHEDULE</span>
        </h1>
      </header>

      {/* INTERACTIVE TRACK & DAY SELECTORS */}

      <section className={styles.scheduleSection}>
        {/* TRACK HEADER */}

        <div className={styles.trackHeader}>
          <div>
            <span className={styles.sectionEyebrow}>
              LIVE CIRCUIT VIEW
            </span>

            <h2>
              THE TRACK<span>.</span>
            </h2>
          </div>

          <span className={styles.trackName}>{trackNames[activeDay]}</span>
        </div>

        {/* EXISTING 3D TRACK */}

        <div className={styles.trackContainer}>
          <RaceTrackScene
            day={activeDay}
            trackFile={tracks[activeDay]}
            events={events}
            selectedEvent={selectedEvent}
            onEventChange={handleEventChange}
          />
        </div>

        {/* LEGEND */}

        <div className={styles.legend}>
          {sectorColors.map((color, index) => (
            <div
              key={index}
              className={styles.legendItem}
            >
              <span style={{ backgroundColor: color }} />
              SECTOR 0{index + 1}
            </div>
          ))}
        </div>

        {/* DAY SELECTOR */}

        <div className={styles.daySelector}>
          {festivalDays.map((day) => (
            <button
              key={day}
              type="button"
              aria-pressed={activeDay === day}
              className={`${styles.dayButton} ${
                activeDay === day ? styles.activeDay : ""
              }`}
              onClick={() => handleDayChange(day)}
            >
              <span>DAY 0{day}</span>

              <strong>
                {dayLabels[day]}
              </strong>

              <span className={styles.dayArrow} aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
      </section>

      {/* EVENT DETAILS */}

      <section className={styles.detailsSection}>
        <div className={styles.detailsLabel}>
          <span className={styles.sectionEyebrow}>
            SELECTED EVENT
          </span>

          <h2>
            RACE
            <br />
            INTEL<span>.</span>
          </h2>
        </div>

        <div className={styles.detailsContent}>
          <div className={styles.detailsTop}>
            <span
              className={styles.detailsSector}
              style={{ color: sectorColors[selectedEvent % sectorColors.length] }}
            >
              SECTOR 0{selectedEvent + 1}
            </span>

            <span>
              EVENT {String(currentEvent ? eventPosition : 0).padStart(2, "0")} / {String(totalEvents).padStart(2, "0")}
            </span>
          </div>

          <h3>{currentEvent?.title ?? "To Be Announced"}</h3>

          <p>{currentEvent?.description ?? "Event details will be announced soon."}</p>

          <div className={styles.detailsInfo}>
            <div>
              <span>TIME</span>
              <strong>{currentEvent?.time ?? "TBD"}</strong>
            </div>

            <div>
              <span>LOCATION</span>
              <strong>{currentEvent?.venue ?? "TBD"}</strong>
            </div>

            <div>
              <span>CATEGORY</span>
              <strong>{currentEvent?.category ?? "TBD"}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}

      <footer className={styles.pageFooter}>
        <span>YUVAAN 2K27</span>

        <span>
          END OF THE LINE. START OF THE EXPERIENCE.
        </span>
      </footer>
    </div>
  );
}