"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useItems, usePage } from "@/components/content/ContentProvider";
import { FEST_HEADS, MEMBER_LIST, TEAM_LIST, type MemberEntry, type TeamEntry } from "@/lib/data/team";
import styles from "./teams.module.css";

type Member = Partial<MemberEntry> & { id: string };

function headRows(count: number) {
  const rows: [number, number][] = [];
  for (let start = 0; start < count; start = rows[rows.length - 1][1]) rows.push([start, Math.min(count, start + (start ? 5 : 3))]);
  return rows;
}

const TEAM_PLACEHOLDER_SLOTS: Member[] = [1, 2, 3, 4].map((slot) => ({ id: `empty-${slot}` }));

export default function TeamsPage() {
  const text = usePage("team");
  const teamList = useItems("teams", TEAM_LIST);
  const members = useItems("members", MEMBER_LIST);
  const heads = teamList.find((team) => team.id === FEST_HEADS.id);
  const teams = teamList.filter((team) => team.id !== FEST_HEADS.id);
  const membersOf = (team: TeamEntry) => members.filter((member) => member.team === team.id);
  const [activeTeam, setActiveTeam] = useState<TeamEntry | null>(null);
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
      <div className={styles.noise} />
      <div className={styles.vignette} />
      <div className={styles.scanlines} />

      <section className={styles.intro}>
        <div className={styles.eyebrow}>
          <span />
          {text.eyebrow}
          <span />
        </div>

        <h1>
          {text.title} <span>{text.titleAccent}</span>
        </h1>

        <p>
          {text.intro}
        </p>

        <div className={styles.instruction}>
          <span className={styles.crosshair}>⌖</span>
          SELECT A TEAM BOARD
        </div>
      </section>

      {heads && <section className={styles.headRoom} aria-label="Fest Heads">
        <div className={styles.headRoomLabel}>
          <span>COMMAND TIER</span>
          <span>LEADERSHIP</span>
        </div>

        <div className={styles.headRoomWalls}>
          <button
            key={heads.id}
            type="button"
            className={`${styles.wallBoard} ${styles.headWallBoard}`}
            style={
              {
                "--team-color": heads.color,
                "--team-accent": heads.accent,
              } as CSSProperties
            }
            onClick={() => setActiveTeam(heads)}
            aria-label={`Investigate ${heads.name}`}
          >
            <div className={styles.boardTop}>
              <span>FILE // 00</span>
              <span className={styles.boardStatus}>● LIVE</span>
            </div>

            <div className={styles.boardPhotos} aria-hidden="true">
              {membersOf(heads).slice(0, 3).map((member, i) => (
                <div
                  key={member.id}
                  className={`${styles.miniPhoto} ${styles[`mini${i}`]}`}
                >
                  {member.photo && <img src={member.photo} alt="" />}
                </div>
              ))}
            </div>

            <div className={styles.boardSymbol} aria-hidden="true">
              {heads.symbol}
            </div>

            <div className={styles.boardInfo}>
              <h2>{heads.name}</h2>
              <p>{membersOf(heads).length} MEMBERS</p>
            </div>

            <div className={styles.boardPin} />
            <div className={styles.boardCorner}>↗</div>
          </button>
        </div>

        <div className={styles.tierConnector} aria-hidden="true">
          <span className={styles.tierStem} />
          <span className={styles.tierNode} />
        </div>
      </section>}

      <section className={styles.room}>
        <div className={styles.roomLabel}>
          <span>SECTOR 01</span>
          <span>TEAM ROSTER</span>
          <span>YUVAAN 2K27</span>
        </div>

        <div className={styles.roomWalls}>
          {teams.map((team, index) => {
            const displayName = team.name;
            const roster = membersOf(team);
            return (
              <button
                key={team.id}
                className={`${styles.wallBoard} ${styles[`board${(index % 6) + 1}`]}`}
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
                  <span>FILE // {String(index + 1).padStart(2, "0")}</span>
                  <span className={styles.boardStatus}>● LIVE</span>
                </div>

                <div className={styles.boardPhotos} aria-hidden="true">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className={`${styles.miniPhoto} ${styles[`mini${i}`]}`}>
                      {roster[i]?.photo && <img src={roster[i].photo} alt="" />}
                    </div>
                  ))}
                </div>

                <div className={styles.boardSymbol} aria-hidden="true">
                  {team.symbol}
                </div>

                <div className={styles.boardInfo}>
                  <h2>{displayName}</h2>
                  <p>{roster.length || "--"} MEMBERS</p>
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
                  CLASSIFIED FILE // {activeTeam.name.replace(/ Team$/, "").toUpperCase()}
                </span>

                <h2>{activeTeam.name}</h2>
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
                  membersOf(activeTeam).length || TEAM_PLACEHOLDER_SLOTS.length
                ).padStart(2, "0")}{" "}
                RECORDS FOUND
              </span>
            </div>

            {membersOf(activeTeam).length ? (
              <div className={styles.festHeadsMemberBoard}>
                {headRows(membersOf(activeTeam).length).map(([start, end], rowIndex) => (
                  <div key={rowIndex} className={styles.festHeadsMemberRow}>
                    {membersOf(activeTeam).slice(start, end).map((member, offset) => {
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
                          aria-label={member.name}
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
              {activeMember.name ? (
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
                      <strong>{activeTeam.name}</strong>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className={styles.dossierBottom}>
              <span>SUBJECT UNDER SURVEILLANCE</span>
              <span>FILE END // {String((membersOf(activeTeam).findIndex((member) => member.id === activeMember.id) + 1) || Number(activeMember.id.split("-")[1])).padStart(2, "0")}</span>
            </div>
          </article>
        </section>
      )}
    </main>
  );
}
