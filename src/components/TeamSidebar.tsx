"use client";
import React from "react";
import { Team, TEAM_LOGO_MAP } from "@/data/teams";
import { formatCr } from "@/data/players";
import styles from "./TeamSidebar.module.css";

interface Props {
  teams: Team[];
  maxSquad: number;
  maxOverseas: number;
  leadingTeam: string | null;
  onSelectTeam: (team: Team) => void;
}

export default function TeamSidebar({
  teams,
  maxSquad,
  maxOverseas,
  leadingTeam,
  onSelectTeam,
}: Props) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <div className={styles.headerTitleWrap}>
          <span className={styles.sidebarTitle}>FRANCHISES</span>
          <span className={styles.teamCount}>10</span>
        </div>
        <span className={styles.sidebarSub}>CLICK TO VIEW SQUAD</span>
      </div>

      <div className={styles.list}>
        {teams.map((team) => {
          const isLeading = team.id === leadingTeam;
          const pursePercent = Math.max(0, Math.min(100, (team.purse / team.initialPurse) * 100));

          return (
            <div
              key={team.id}
              className={`${styles.teamCard} ${isLeading ? styles.leadingCard : ""}`}
              onClick={() => onSelectTeam(team)}
              style={{
                "--team-color": team.color,
              } as React.CSSProperties}
            >
              {/* Card Header: Logo, Team ID & Leading Badge */}
              <div className={styles.cardHeader}>
                <div className={styles.brandWrap}>
                  <img
                    src={`/logos/${TEAM_LOGO_MAP[team.id]}`}
                    alt={team.id}
                    className={styles.logo}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                  <span className={styles.teamId}>{team.id}</span>
                </div>
                {isLeading && <span className={styles.leadBadge}>BID</span>}
              </div>

              {/* Card Middle: Large High-Visibility Purse */}
              <div className={styles.purseWrap}>
                <span className={styles.purse}>{formatCr(team.purse)}</span>
              </div>

              {/* Purse meter bar */}
              <div className={styles.meter}>
                <div
                  className={styles.meterFill}
                  style={{ width: `${pursePercent}%`, backgroundColor: team.color }}
                />
              </div>

              {/* Card Bottom: Squad & Overseas Counters */}
              <div className={styles.cardBottom}>
                <span className={styles.metaBadge}>
                  Sq: <b>{team.squad.length}</b>/{maxSquad}
                </span>
                <span className={styles.metaBadge}>
                  OS: <b>{team.overseas}</b>/{maxOverseas}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
