"use client";
import React from "react";
import { Team, TEAM_LOGO_MAP } from "@/data/teams";
import { formatCr, PLAYERS } from "@/data/players";
import { GlobeIcon, CrossIcon } from "@/components/Icons";
import styles from "./SquadModal.module.css";

interface Props {
  team: Team | null;
  maxSquad: number;
  maxOverseas: number;
  onClose: () => void;
}

export default function SquadModal({ team, maxSquad, maxOverseas, onClose }: Props) {
  if (!team) return null;

  const totalSpent = team.initialPurse - team.purse;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} style={{ borderColor: team.color }}>
        <button className={styles.closeBtn} onClick={onClose} title="Close squad modal">
          <CrossIcon size={14} />
        </button>

        <div className={styles.header}>
          <img
            src={`/logos/${TEAM_LOGO_MAP[team.id]}`}
            alt={team.name}
            className={styles.logo}
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
          <div>
            <h2 className={styles.teamName} style={{ color: team.color }}>{team.name}</h2>
            <div className={styles.summaryBar}>
              <span>Squad: <b>{team.squad.length} / {maxSquad}</b></span>
              <span>•</span>
              <span>Overseas: <b>{team.overseas} / {maxOverseas}</b></span>
              <span>•</span>
              <span>Remaining Purse: <b style={{ color: "#f5c542" }}>{formatCr(team.purse)}</b></span>
              <span>•</span>
              <span>Spent: <b>{formatCr(totalSpent)}</b></span>
            </div>
          </div>
        </div>

        <div className={styles.divider} />

        <div className={styles.content}>
          {team.squad.length === 0 ? (
            <div className={styles.empty}>No players signed yet.</div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Player</th>
                    <th>Role</th>
                    <th>Type</th>
                    <th style={{ textAlign: "right" }}>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {team.squad.map((item, idx) => {
                    const matchedPlayer = PLAYERS.find((p) => p.name === item.playerName);
                    const photoSrc = matchedPlayer?.imageFile
                      ? `/Players/${matchedPlayer.imageFile}`
                      : `/Players/${item.playerName}.png`;

                    const initials = item.playerName
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase();

                    return (
                      <tr key={`${item.playerName}-${idx}`}>
                        <td className={styles.idx}>{idx + 1}</td>
                        <td className={styles.playerName}>
                          <div style={{ position: "relative", width: 32, height: 32, flexShrink: 0 }}>
                            <img
                              src={photoSrc}
                              alt={item.playerName}
                              className={styles.miniPhoto}
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = "none";
                                const parent = target.parentElement;
                                if (parent) {
                                  const fallback = parent.querySelector(".initials-badge") as HTMLElement;
                                  if (fallback) fallback.style.display = "flex";
                                }
                              }}
                            />
                            <div
                              className="initials-badge"
                              style={{
                                display: "none",
                                width: 32,
                                height: 32,
                                borderRadius: "50%",
                                background: "rgba(255,255,255,0.08)",
                                color: team.color,
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "0.7rem",
                                fontWeight: "bold",
                              }}
                            >
                              {initials}
                            </div>
                          </div>
                          {item.playerName}
                        </td>
                        <td>
                          <span className={styles.roleBadge}>{item.role}</span>
                        </td>
                        <td>
                          {item.overseas ? (
                            <span className={styles.overseasBadge}>
                              <GlobeIcon size={12} style={{ marginRight: 4, verticalAlign: "middle" }} />
                              Overseas
                            </span>
                          ) : (
                            <span className={styles.indianBadge}>Indian</span>
                          )}
                        </td>
                        <td className={styles.price}>{formatCr(item.amount)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
