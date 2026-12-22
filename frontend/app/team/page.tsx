
"use client";

import { useEffect, useState, type CSSProperties } from "react";
import styles from "./teams.module.css";

type Member = {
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

type Team = {
  id: string;
  name: string;
  faction: string;
  description: string;
  color: string;
  accent: string;
  symbol: string;
  members: Member[];
};

const TEAMS: Team[] = [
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

const FEST_HEADS: Team = {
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

const FEST_HEAD_ROW_SLICES = [
  [0, 3],
  [3, 8],
  [8, 13],
] as const;

const TEAM_PLACEHOLDER_SLOTS: Member[] = Array.from({ length: 4 }, (_, index) => ({
  id: index + 1,
  name: "",
  alias: "",
  character: "",
  role: "",
  threat: "",
  ability: "",
  status: "",
}));

const TEAM_DISPLAY_NAMES: Record<string, string> = {
  marketing: "PR Team",
  management: "Event Management Team",
  content: "Media/Marketing Team",
};

function getTeamDisplayName(team: Team) {
  return TEAM_DISPLAY_NAMES[team.id] ?? team.name;
}

function getTeamFileLabel(team: Team) {
  const displayName = TEAM_DISPLAY_NAMES[team.id];
  return (displayName ? displayName.replace(/ Team$/, "") : team.id).toUpperCase();
}

function getInitials(name: string) {
  if (!name || name === "Name unavailable") return name ? "—" : "";

  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function TeamsPage() {
  const [activeTeam, setActiveTeam] = useState<Team | null>(null);
  const [activeMember, setActiveMember] = useState<Member | null>(null);

  const closeMember = () => setActiveMember(null);

  const closeTeam = () => {
    setActiveMember(null);
    setActiveTeam(null);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (activeMember) {
          setActiveMember(null);
        } else {
          setActiveTeam(null);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeMember]);

  return (
    <main className={`${styles.page} team-page`}>
      {/* Background atmosphere */}
      <div className={styles.noise} />
      <div className={styles.vignette} />
      <div className={styles.scanlines} />

      {/* Main heading */}
      <section className={styles.intro}>
        <div className={styles.eyebrow}>
          <span />
          CLASSIFIED PERSONNEL DATABASE
          <span />
        </div>

        <h1>
          THE <span>WAR ROOM</span>
        </h1>

        <p>
          Choose a team to view its roster.
        </p>

        <div className={styles.instruction}>
          <span className={styles.crosshair}>⌖</span>
          SELECT A TEAM BOARD
        </div>
      </section>

      {/* Fest Heads */}
      <section className={styles.headRoom} aria-label="Fest Heads">
        <div className={styles.headRoomLabel}>
          <span>COMMAND TIER</span>
          <span>LEADERSHIP</span>
        </div>

        <div className={styles.headRoomWalls}>
          <button
            key={FEST_HEADS.id}
            type="button"
            className={`${styles.wallBoard} ${styles.headWallBoard}`}
            style={
              {
                "--team-color": FEST_HEADS.color,
                "--team-accent": FEST_HEADS.accent,
              } as CSSProperties
            }
            onClick={() => setActiveTeam(FEST_HEADS)}
            aria-label={`Investigate ${FEST_HEADS.name}`}
          >
            <div className={styles.boardTop}>
              <span>FILE // 00</span>
              <span className={styles.boardStatus}>● LIVE</span>
            </div>

            <div className={styles.boardPhotos} aria-hidden="true">
              {FEST_HEADS.members.slice(0, 3).map((member, i) => (
                <div
                  key={member.id}
                  className={`${styles.miniPhoto} ${styles[`mini${i}`]}`}
                >
                  {member.photo && <img src={member.photo} alt="" />}
                </div>
              ))}
            </div>

            <div className={styles.boardSymbol} aria-hidden="true">
              {FEST_HEADS.symbol}
            </div>

            <div className={styles.boardInfo}>
              <h2>{FEST_HEADS.name}</h2>
              <p>{FEST_HEADS.members.length} MEMBERS</p>
            </div>

            <div className={styles.boardPin} />
            <div className={styles.boardCorner}>↗</div>
          </button>
        </div>

        <div className={styles.tierConnector} aria-hidden="true">
          <span className={styles.tierStem} />
          <span className={styles.tierNode} />
        </div>
      </section>

      {/* War room */}
      <section className={styles.room}>
        <div className={styles.roomLabel}>
          <span>SECTOR 01</span>
          <span>TEAM ROSTER</span>
          <span>YUVAAN 2K27</span>
        </div>

        <div className={styles.roomWalls}>
          {TEAMS.map((team, index) => {
            const displayName = getTeamDisplayName(team);
            return (
              <button
                key={team.id}
                className={`${styles.wallBoard} ${styles[`board${index + 1}`]}`}
                style={
                  {
                    "--team-color": team.color,
                    "--team-accent": team.accent,
                  } as CSSProperties
                }
                onClick={() => setActiveTeam(team)}
                aria-label={`Investigate ${displayName}`}
              >
                <div className={styles.boardTop}>
                  <span>FILE // 0{index + 1}</span>
                  <span className={styles.boardStatus}>● LIVE</span>
                </div>

                <div className={styles.boardPhotos} aria-hidden="true">
                  {team.members.slice(0, 3).map((member, i) => (
                    <div
                      key={member.id}
                      className={`${styles.miniPhoto} ${styles[`mini${i}`]}`}
                    />
                  ))}
                </div>

                <div className={styles.boardSymbol} aria-hidden="true">
                  {team.symbol}
                </div>

                <div className={styles.boardInfo}>
                  <h2>{displayName}</h2>
                  <p>-- MEMBERS</p>
                </div>

                <div className={styles.boardPin} />
                <div className={styles.boardCorner}>↗</div>
              </button>
            );
          })}
        </div>

        <div className={styles.roomFloor}>
          <div className={styles.floorLight} />
        </div>
      </section>

      {/* TEAM BOARD ZOOM */}
      {activeTeam && (
        <section
          className={styles.boardOverlay}
          style={
            {
              "--team-color": activeTeam.color,
              "--team-accent": activeTeam.accent,
            } as CSSProperties
          }
        >
          <button
            type="button"
            className={styles.boardBackdrop}
            onClick={closeTeam}
            aria-label="Close team file"
          />

          <div className={styles.expandedBoard}>
            <button
              type="button"
              className={styles.fileClose}
              onClick={closeTeam}
              aria-label="Close team file"
            >
              &times;
            </button>

            <div className={styles.expandedBoardHeader}>
              <div>
                <span className={styles.fileNumber}>
                  CLASSIFIED FILE // {getTeamFileLabel(activeTeam)}
                </span>

                <h2>{getTeamDisplayName(activeTeam)}</h2>
                <h3>{activeTeam.faction}</h3>
                <p>{activeTeam.description}</p>
              </div>
              <div className={styles.bigSymbol} aria-hidden="true">
                {activeTeam.symbol}
              </div>
            </div>

            <div className={styles.evidenceLabel}>
              <span>KNOWN ASSOCIATES</span>
              <span>
                {String(
                  activeTeam.id === FEST_HEADS.id
                    ? activeTeam.members.length
                    : TEAM_PLACEHOLDER_SLOTS.length
                ).padStart(2, "0")}{" "}
                RECORDS FOUND
              </span>
            </div>

            {activeTeam.id === FEST_HEADS.id ? (
              <div className={styles.festHeadsMemberBoard}>
                {FEST_HEAD_ROW_SLICES.map(([start, end], rowIndex) => (
                  <div key={rowIndex} className={styles.festHeadsMemberRow}>
                    {activeTeam.members.slice(start, end).map((member, offset) => {
                      const index = start + offset;
                      return (
                        <button
                          key={member.id}
                          type="button"
                          className={`${styles.memberPin} ${styles.festHeadsMemberPin}`}
                          style={
                            {
                              "--pin-rotation": `${((index % 3) - 1) * 3}deg`,
                              "--pin-color": activeTeam.accent,
                            } as CSSProperties
                          }
                          onClick={() => setActiveMember(member)}
                          aria-label={member.name || "Open empty Fest Head profile"}
                        >
                          <span className={styles.stringLine} />

                          <div className={styles.memberPhoto}>
                            {member.photo ? (
                              <img src={member.photo} alt={member.name} />
                            ) : (
                              <div className={styles.photoPlaceholder} />
                            )}

                            <span className={styles.photoPin} />
                          </div>

                          <div
                            className={`${styles.memberLabel} ${styles.festHeadsMemberLabel}`}
                          >
                            {member.name ? (
                              <strong>{member.name}</strong>
                            ) : (
                              <span className={styles.emptySlotLineWide} aria-hidden="true" />
                            )}
                            {member.role ? (
                              <span>{member.role}</span>
                            ) : (
                              <span className={styles.emptySlotLine} aria-hidden="true" />
                            )}
                          </div>

                          <span className={styles.viewFile}>OPEN FILE ↗</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.memberBoard}>
                {TEAM_PLACEHOLDER_SLOTS.map((member, index) => (
                  <button
                    key={member.id}
                    type="button"
                    className={styles.memberPin}
                    style={
                      {
                        "--pin-rotation": `${(index % 3 - 1) * 3}deg`,
                        "--pin-color": activeTeam.accent,
                      } as CSSProperties
                    }
                    onClick={() => setActiveMember(member)}
                    aria-label="Open member file — NO INFO"
                  >
                    <span className={styles.stringLine} />

                    <div className={styles.memberPhoto}>
                      <div className={styles.photoPlaceholder}>
                        <small>NO INFO</small>
                      </div>

                      <span className={styles.photoPin} />
                    </div>

                    <div className={styles.memberLabel}>
                      <strong>NO INFO</strong>
                    </div>

                    <span className={styles.viewFile}>
                      OPEN FILE ↗
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className={styles.boardFooter}>
              <span>DO NOT DISTRIBUTE // INTERNAL USE ONLY</span>
              <span>YUVAAN SECURITY DIVISION</span>
            </div>
          </div>
        </section>
      )}

      {/* INDIVIDUAL DOSSIER */}
      {activeMember && activeTeam && (
        <section className={styles.dossierOverlay}>
          <div
            className={styles.dossierBackdrop}
            onClick={closeMember}
          />

          <article className={styles.dossier}>
            <button
              className={styles.dossierClose}
              onClick={closeMember}
              aria-label="Close dossier"
            >
              ✕
            </button>

            <div className={styles.dossierTop}>
              <span>YUVAAN INTELLIGENCE AGENCY</span>
              <span className={styles.redacted}>CLASSIFIED</span>
            </div>

            <div className={styles.dossierContent}>
              {activeTeam.id === FEST_HEADS.id ? (
                <>
                  <div className={styles.dossierPortrait}>
                    {activeMember.photo ? (
                      <img src={activeMember.photo} alt={activeMember.name} />
                    ) : (
                      <div className={styles.dossierPlaceholder}>
                        <small>PHOTOGRAPH UNAVAILABLE</small>
                      </div>
                    )}
                  </div>

                  <div className={styles.dossierDetails}>
                    <span className={styles.dossierEyebrow}>
                      PERSONNEL IDENTIFICATION
                    </span>

                    <h2>{activeMember.alias || "TBD"}</h2>

                    {activeMember.character ? (
                      <p className={styles.characterName}>
                        CHARACTER: {activeMember.character.toUpperCase()}
                      </p>
                    ) : null}

                    <div className={styles.dossierDivider} />

                    <div className={styles.detailRow}>
                      <span>REAL IDENTITY</span>
                      <strong>{activeMember.name || "TBD"}</strong>
                    </div>

                    <div className={styles.detailRow}>
                      <span>DESIGNATION</span>
                      <strong>{activeMember.role || "TBD"}</strong>
                    </div>

                    <div className={styles.detailRow}>
                      <span>SECTION</span>
                      <strong>{activeTeam.faction}</strong>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className={styles.dossierPortrait}>
                    <div className={styles.dossierPlaceholder}>
                      <small>NO INFO</small>
                    </div>
                  </div>

                  <div className={styles.dossierDetails}>
                    <span className={styles.dossierEyebrow}>
                      PERSONNEL IDENTIFICATION
                    </span>

                    <h2>NO INFO</h2>

                    <div className={styles.dossierDivider} />

                    <div className={styles.detailRow}>
                      <span>REAL IDENTITY</span>
                      <strong>NO INFO</strong>
                    </div>

                    <div className={styles.detailRow}>
                      <span>DESIGNATION</span>
                      <strong>NO INFO</strong>
                    </div>

                    <div className={styles.detailRow}>
                      <span>TEAM</span>
                      <strong>{getTeamDisplayName(activeTeam)}</strong>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className={styles.dossierBottom}>
              <span>SUBJECT UNDER SURVEILLANCE</span>
              <span>FILE END // 0{activeMember.id}</span>
            </div>
          </article>
        </section>
      )}
    </main>
  );
}
