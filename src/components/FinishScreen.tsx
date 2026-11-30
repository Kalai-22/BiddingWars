"use client";
import React, { useState } from "react";
import { AuctionPlayer, formatCr, PLAYERS } from "@/data/players";
import { Team, TEAM_LOGO_MAP } from "@/data/teams";
import ThemeToggle from "@/components/ThemeToggle";
import { GlobeIcon } from "@/components/Icons";
import styles from "./FinishScreen.module.css";

interface Props {
  teams: Team[];
  players: AuctionPlayer[];
  onReset: () => void;
}

export default function FinishScreen({ teams, players, onReset }: Props) {
  const [activeTab, setActiveTab] = useState<"teams" | "topBuys" | "retained" | "unsold">("teams");
  const [selectedTeam, setSelectedTeam] = useState<string>(teams[0]?.id || "");

  const soldPlayers = players
    .filter((p) => p.status === "sold" && p.soldFor)
    .sort((a, b) => (b.soldFor || 0) - (a.soldFor || 0));

  const retainedPlayers = players.filter((p) => p.status === "retained");

  const unsoldPlayers = players.filter((p) => p.status === "unsold");

  const totalSpent = teams.reduce((acc, t) => acc + (t.initialPurse - t.purse), 0);

  const teamData = teams.find((t) => t.id === selectedTeam) || teams[0];

  return (
    <div className={styles.screen}>
      <div className={styles.header}>
        <div className={styles.titleWrap}>
          <img src="/bidding-wars-logo.jpg" alt="BIDDING WARS" className={styles.brandLogo} />
          <div>
            <h1 className={styles.title}>BIDDING WARS · AUCTION COMPLETED</h1>
            <p className={styles.subtitle}>Cricket&apos;s Craziest Auction Ride · Final Squads &amp; Financial Summary</p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <ThemeToggle />
          <button className={styles.resetBtn} onClick={onReset}>
            Restart New Auction
          </button>
        </div>
      </div>

      <div className={styles.statsRow}>
        <div className={styles.statBox}>
          <span className={styles.statLabel}>TOTAL EXPENDITURE</span>
          <span className={styles.statValue} style={{ color: "#f5c542" }}>
            {formatCr(totalSpent)}
          </span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statLabel}>PLAYERS SOLD</span>
          <span className={styles.statValue} style={{ color: "#10b981" }}>
            {soldPlayers.length}
          </span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statLabel}>PLAYERS RETAINED</span>
          <span className={styles.statValue} style={{ color: "#60a5fa" }}>
            {retainedPlayers.length}
          </span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statLabel}>UNSOLD</span>
          <span className={styles.statValue} style={{ color: "#ef4444" }}>
            {unsoldPlayers.length}
          </span>
        </div>
      </div>

      <div className={styles.tabs}>
        <button
          className={`${styles.tabBtn} ${activeTab === "teams" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("teams")}
        >
          Team Rosters ({teams.length})
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === "topBuys" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("topBuys")}
        >
          Top Auction Buys ({soldPlayers.length})
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === "retained" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("retained")}
        >
          Retained Stars ({retainedPlayers.length})
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === "unsold" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("unsold")}
        >
          Unsold Players ({unsoldPlayers.length})
        </button>
      </div>

      <div className={styles.content}>
        {activeTab === "teams" && (
          <div className={styles.teamView}>
            <div className={styles.teamPills}>
              {teams.map((t) => (
                <button
                  key={t.id}
                  className={`${styles.teamPill} ${selectedTeam === t.id ? styles.activePill : ""}`}
                  style={{
                    borderColor: selectedTeam === t.id ? t.color : "transparent",
                    color: selectedTeam === t.id ? t.color : "#94a3b8",
                  }}
                  onClick={() => setSelectedTeam(t.id)}
                >
                  <img
                    src={`/logos/${TEAM_LOGO_MAP[t.id]}`}
                    alt={t.id}
                    className={styles.pillLogo}
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                  <span>{t.id}</span>
                </button>
              ))}
            </div>

            {teamData && (
              <div className={styles.rosterCard} style={{ borderColor: teamData.color }}>
                <div className={styles.rosterHeader}>
                  <img
                    src={`/logos/${TEAM_LOGO_MAP[teamData.id]}`}
                    alt={teamData.id}
                    className={styles.rosterLogo}
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                  <div>
                    <h2 className={styles.rosterTeamName} style={{ color: teamData.color }}>
                      {teamData.name}
                    </h2>
                    <div className={styles.rosterMetrics}>
                      <span>Total Squad: <b>{teamData.squad.length}</b></span>
                      <span>•</span>
                      <span>Overseas: <b>{teamData.overseas}</b></span>
                      <span>•</span>
                      <span>Purse Left: <b style={{ color: "#f5c542" }}>{formatCr(teamData.purse)}</b></span>
                      <span>•</span>
                      <span>Spent: <b>{formatCr(teamData.initialPurse - teamData.purse)}</b></span>
                    </div>
                  </div>
                </div>

                <div className={styles.playerList}>
                  {teamData.squad.length === 0 ? (
                    <p className={styles.emptyNotice}>No players signed.</p>
                  ) : (
                    teamData.squad.map((item, idx) => {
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
                        <div key={idx} className={styles.playerRow}>
                          <div className={styles.playerInfo}>
                            <span className={styles.playerIdx}>{idx + 1}</span>
                            <div style={{ position: "relative", width: 36, height: 36, flexShrink: 0 }}>
                              <img
                                src={photoSrc}
                                alt={item.playerName}
                                className={styles.playerAvatar}
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = "none";
                                  const parent = target.parentElement;
                                  if (parent) {
                                    const fallback = parent.querySelector(".fb-init") as HTMLElement;
                                    if (fallback) fallback.style.display = "flex";
                                  }
                                }}
                              />
                              <div
                                className="fb-init"
                                style={{
                                  display: "none",
                                  width: 36,
                                  height: 36,
                                  borderRadius: "50%",
                                  background: "rgba(255,255,255,0.08)",
                                  color: teamData.color,
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontWeight: "bold",
                                  fontSize: "0.8rem",
                                }}
                              >
                                {initials}
                              </div>
                            </div>
                            <div>
                              <span className={styles.playerNameText}>{item.playerName}</span>
                              <span className={styles.playerSubText}>
                                {item.role} {item.overseas && <>• <GlobeIcon size={12} style={{ verticalAlign: "middle" }} /> Overseas</>}
                              </span>
                            </div>
                          </div>
                          <span className={styles.playerPrice}>{formatCr(item.amount)}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "topBuys" && (
          <div className={styles.topBuysList}>
            {soldPlayers.map((player, idx) => (
              <div key={player.name} className={styles.buyCard}>
                <span className={styles.rankBadge}>#{idx + 1}</span>
                <img
                  src={player.imageFile ? `/Players/${player.imageFile}` : `/Players/${player.name}.png`}
                  alt={player.name}
                  className={styles.buyAvatar}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none";
                  }}
                />
                <div className={styles.buyInfo}>
                  <span className={styles.buyName}>{player.name}</span>
                  <span className={styles.buyRole}>
                    {player.role} • {player.country}
                  </span>
                </div>
                <div className={styles.buyTeamBadge}>
                  {player.soldTo && (
                    <img
                      src={`/logos/${TEAM_LOGO_MAP[player.soldTo]}`}
                      alt={player.soldTo}
                      className={styles.buyTeamLogo}
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  )}
                  <span>{player.soldTo}</span>
                </div>
                <span className={styles.buyPrice}>{formatCr(player.soldFor || 0)}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "retained" && (
          <div className={styles.topBuysList}>
            {retainedPlayers.map((player, idx) => (
              <div key={player.name} className={styles.buyCard}>
                <span className={styles.rankBadge}>#{idx + 1}</span>
                <img
                  src={player.imageFile ? `/Players/${player.imageFile}` : `/Players/${player.name}.png`}
                  alt={player.name}
                  className={styles.buyAvatar}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none";
                  }}
                />
                <div className={styles.buyInfo}>
                  <span className={styles.buyName}>{player.name}</span>
                  <span className={styles.buyRole}>
                    {player.role} • {player.country} • {player.capped ? "Capped" : "Uncapped"}
                  </span>
                </div>
                <div className={styles.buyTeamBadge}>
                  {player.soldTo && (
                    <img
                      src={`/logos/${TEAM_LOGO_MAP[player.soldTo]}`}
                      alt={player.soldTo}
                      className={styles.buyTeamLogo}
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  )}
                  <span>{player.soldTo}</span>
                </div>
                <span className={styles.buyPrice} style={{ color: "#60a5fa" }}>RETAINED</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "unsold" && (
          <div className={styles.unsoldGrid}>
            {unsoldPlayers.length === 0 ? (
              <p className={styles.emptyNotice}>All players were sold or retained!</p>
            ) : (
              unsoldPlayers.map((player) => (
                <div key={player.name} className={styles.unsoldCard}>
                  <img
                    src={player.imageFile ? `/Players/${player.imageFile}` : `/Players/${player.name}.png`}
                    alt={player.name}
                    className={styles.unsoldAvatar}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = "none";
                    }}
                  />
                  <span className={styles.unsoldName}>{player.name}</span>
                  <span className={styles.unsoldSubRole}>
                    {player.role} • Base {formatCr(player.basePrice)}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
