"use client";
import React, { useState } from "react";
import { AuctionPlayer, formatCr } from "@/data/players";
import { Team, TEAM_LOGO_MAP } from "@/data/teams";
import {
  TeamRetentionSelection,
  calculateRetentionCost,
  DEFAULT_RETENTIONS,
} from "@/hooks/useAuction";
import ThemeToggle from "@/components/ThemeToggle";
import { ZapIcon, ArrowRightIcon, ArrowLeftIcon, GlobeIcon, CheckIcon } from "@/components/Icons";
import styles from "./RetentionScreen.module.css";

interface Props {
  teams: Team[];
  allPlayers: AuctionPlayer[];
  initialRetentions: TeamRetentionSelection;
  initialPurseCr: number;
  onConfirm: (retentions: TeamRetentionSelection, updatedPlayers?: AuctionPlayer[]) => void;
  onBack: () => void;
}

export default function RetentionScreen({
  teams,
  allPlayers,
  initialRetentions,
  initialPurseCr,
  onConfirm,
  onBack,
}: Props) {
  const [retentions, setRetentions] = useState<TeamRetentionSelection>(initialRetentions);
  const [selectedTeamId, setSelectedTeamId] = useState<string>(teams[0]?.id || "CSK");
  const [playerList, setPlayerList] = useState<AuctionPlayer[]>(allPlayers);

  const selectedTeam = teams.find((t) => t.id === selectedTeamId) || teams[0];

  // Players belonging to the currently selected franchise
  const teamSquadPlayers = playerList.filter(
    (p) => p.originalTeam === selectedTeam.id
  );

  const currentTeamRetainedNames = retentions[selectedTeam.id] || [];
  const currentTeamRetainedPlayers = playerList.filter((p) =>
    currentTeamRetainedNames.includes(p.name)
  );

  const currentTeamCost = calculateRetentionCost(currentTeamRetainedPlayers);
  const remainingPurseCr = Math.max(0, initialPurseCr - currentTeamCost.totalCr);

  const toggleRetention = (player: AuctionPlayer) => {
    const isRetained = currentTeamRetainedNames.includes(player.name);
    let updated: string[];

    if (isRetained) {
      updated = currentTeamRetainedNames.filter((n) => n !== player.name);
    } else {
      if (currentTeamRetainedNames.length >= 3) {
        alert("Maximum 3 retentions allowed per franchise!");
        return;
      }
      updated = [...currentTeamRetainedNames, player.name];
    }

    setRetentions({
      ...retentions,
      [selectedTeam.id]: updated,
    });
  };

  const toggleCapped = (player: AuctionPlayer) => {
    setPlayerList((prev) =>
      prev.map((p) => (p.name === player.name ? { ...p, capped: !p.capped } : p))
    );
  };

  const loadDefaultRetentions = () => {
    setRetentions(DEFAULT_RETENTIONS);
  };

  const clearAllRetentions = () => {
    const cleared: TeamRetentionSelection = {};
    teams.forEach((t) => {
      cleared[t.id] = [];
    });
    setRetentions(cleared);
  };

  // Total summary across all teams
  const totalRetainedCount = Object.values(retentions).reduce(
    (acc, list) => acc + list.length,
    0
  );

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <div className={styles.headerInfo}>
          <button className={styles.backBtn} onClick={onBack}>
            <ArrowLeftIcon size={14} style={{ marginRight: 6, verticalAlign: "middle" }} />
            Setup
          </button>
          <div>
            <h1 className={styles.title}>IPL 2026 RETENTION WINDOW</h1>
            <p className={styles.subtitle}>
              Retain up to 3 players per franchise. Retained players bypass the auction.
            </p>
          </div>
        </div>

        <div className={styles.headerActions}>
          <ThemeToggle />
          <button className={styles.secondaryBtn} onClick={loadDefaultRetentions}>
            <ZapIcon size={14} style={{ marginRight: 6, verticalAlign: "middle" }} />
            Auto-Fill Retentions
          </button>
          <button className={styles.secondaryBtn} onClick={clearAllRetentions}>
            Clear All
          </button>
          <button
            className={styles.proceedBtn}
            onClick={() => onConfirm(retentions, playerList)}
          >
            Enter Live Auction
            <ArrowRightIcon size={14} style={{ marginLeft: 6, verticalAlign: "middle" }} />
          </button>
        </div>
      </header>

      {/* Slabs Explainer Banner */}
      <div className={styles.rulesBanner}>
        <div className={styles.ruleItem}>
          <span className={styles.ruleBadge}>SLAB 1</span>
          <span>1st Capped: <b>₹18 Cr</b></span>
        </div>
        <div className={styles.ruleDivider}>•</div>
        <div className={styles.ruleItem}>
          <span className={styles.ruleBadge}>SLAB 2</span>
          <span>2nd Capped: <b>₹14 Cr</b></span>
        </div>
        <div className={styles.ruleDivider}>•</div>
        <div className={styles.ruleItem}>
          <span className={styles.ruleBadge}>SLAB 3</span>
          <span>3rd Capped: <b>₹11 Cr</b></span>
        </div>
        <div className={styles.ruleDivider}>•</div>
        <div className={styles.ruleItem}>
          <span className={styles.ruleBadgeUncapped}>UNCAPPED</span>
          <span>Uncapped Player: <b>₹4 Cr flat</b></span>
        </div>
        <div className={styles.ruleDivider}>•</div>
        <div className={styles.ruleItem}>
          <span>Max: <b>3 Players</b></span>
        </div>
      </div>

      {/* Team Tabs */}
      <div className={styles.teamTabs}>
        {teams.map((t) => {
          const count = (retentions[t.id] || []).length;
          const isSelected = t.id === selectedTeam.id;
          return (
            <button
              key={t.id}
              className={`${styles.teamTab} ${isSelected ? styles.activeTeamTab : ""}`}
              style={{
                borderColor: isSelected ? t.color : "transparent",
              }}
              onClick={() => setSelectedTeamId(t.id)}
            >
              <img
                src={`/logos/${TEAM_LOGO_MAP[t.id]}`}
                alt={t.id}
                className={styles.tabLogo}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <span style={{ color: isSelected ? t.color : "#f1f5f9" }}>{t.id}</span>
              <span className={styles.tabCountBadge}>{count}/3</span>
            </button>
          );
        })}
      </div>

      {/* Selected Team Overview */}
      <div className={styles.teamBanner} style={{ borderColor: selectedTeam.color }}>
        <div className={styles.teamBannerLeft}>
          <img
            src={`/logos/${TEAM_LOGO_MAP[selectedTeam.id]}`}
            alt={selectedTeam.id}
            className={styles.bannerLogo}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <div>
            <h2 className={styles.bannerTeamName} style={{ color: selectedTeam.color }}>
              {selectedTeam.name}
            </h2>
            <div className={styles.bannerSquadMeta}>
              <span>Squad pool: <b>{teamSquadPlayers.length} players</b></span>
              <span>•</span>
              <span>Retained: <b>{currentTeamRetainedNames.length} / 3</b></span>
            </div>
          </div>
        </div>

        <div className={styles.teamBannerRight}>
          <div className={styles.calcBox}>
            <span className={styles.calcLabel}>TOTAL RETENTION COST</span>
            <span className={styles.calcVal} style={{ color: "#f5c542" }}>
              ₹{currentTeamCost.totalCr} Cr
            </span>
          </div>
          <div className={styles.calcBox}>
            <span className={styles.calcLabel}>AUCTION PURSE LEFT</span>
            <span className={styles.calcVal} style={{ color: "#10b981" }}>
              ₹{remainingPurseCr} Cr
            </span>
          </div>
        </div>
      </div>

      {/* Roster Grid */}
      <div className={styles.rosterSection}>
        <div className={styles.rosterGrid}>
          {teamSquadPlayers.map((player) => {
            const isRetained = currentTeamRetainedNames.includes(player.name);
            const breakdownItem = currentTeamCost.breakdown.find(
              (b) => b.player.name === player.name
            );
            const cost = breakdownItem ? breakdownItem.costCr : null;
            const initials = player.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 3)
              .toUpperCase();

            return (
              <div
                key={player.name}
                className={`${styles.playerCard} ${isRetained ? styles.playerCardRetained : ""}`}
                style={isRetained ? { borderColor: selectedTeam.color } : {}}
              >
                <div className={styles.cardTop}>
                  <div className={styles.avatarWrap}>
                    <img
                      src={
                        player.imageFile
                          ? `/Players/${encodeURI(player.imageFile)}`
                          : `/Players/${encodeURI(player.name)}.png`
                      }
                      alt={player.name}
                      className={styles.avatarImg}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        if (target.src.endsWith(".png")) {
                          target.src = `/Players/${encodeURI(player.name)}.avif`;
                        } else if (target.src.endsWith(".avif")) {
                          target.src = `/Players/${encodeURI(player.name)}.jpeg`;
                        } else {
                          target.style.display = "none";
                          const parent = target.parentElement;
                          if (parent) {
                            const fallback = parent.querySelector(
                              `.${styles.avatarInitials}`
                            ) as HTMLElement;
                            if (fallback) fallback.style.display = "flex";
                          }
                        }
                      }}
                    />
                    <div
                      className={styles.avatarInitials}
                      style={{
                        background: `radial-gradient(${selectedTeam.color}44, #0f172a)`,
                        borderColor: selectedTeam.color,
                        display: "none",
                      }}
                    >
                      <span>{initials}</span>
                    </div>
                  </div>

                  <div className={styles.cardHeader}>
                    <div className={styles.playerNameRow}>
                      <span className={styles.cardPlayerName}>{player.name}</span>
                    </div>
                    <div className={styles.cardMeta}>
                      <span>{player.role}</span>
                      {player.overseas && (
                        <span className={styles.overseasTag}>
                          <GlobeIcon size={12} style={{ marginRight: 4, verticalAlign: "middle" }} />
                          Overseas
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className={styles.cardMid}>
                  <button
                    className={`${styles.cappedToggle} ${player.capped ? styles.cappedOn : styles.uncappedOn}`}
                    onClick={() => toggleCapped(player)}
                    title="Click to toggle Capped/Uncapped status"
                  >
                    {player.capped ? "Capped" : "Uncapped (₹4 Cr)"}
                  </button>
                  {player.notes && (
                    <span className={styles.cardNote}>{player.notes}</span>
                  )}
                </div>

                <div className={styles.cardBottom}>
                  {isRetained ? (
                    <div className={styles.retainedTag} style={{ color: selectedTeam.color }}>
                      <CheckIcon size={13} style={{ marginRight: 4, verticalAlign: "middle" }} />
                      RETAINED (₹{cost} Cr)
                    </div>
                  ) : (
                    <div className={styles.unretainedPrice}>
                      Will enter auction
                    </div>
                  )}

                  <button
                    className={`${styles.retainBtn} ${isRetained ? styles.retainBtnActive : ""}`}
                    onClick={() => toggleRetention(player)}
                  >
                    {isRetained ? "Remove" : "+ Retain"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
