"use client";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { AuctionPlayer, formatCr } from "@/data/players";
import { Team, TEAM_LOGO_MAP } from "@/data/teams";
import { SoldHistoryItem } from "@/hooks/useAuction";
import { ZapIcon, TrophyIcon, GavelIcon, ArrowRightIcon } from "@/components/Icons";
import styles from "./SoldTicker.module.css";

interface Props {
  soldHistory?: SoldHistoryItem[];
  allPlayers: AuctionPlayer[];
  teams: Team[];
  totalSold?: number;
}

export default function SoldTicker({ soldHistory, allPlayers, teams, totalSold }: Props) {
  const [mode, setMode] = useState<"latest" | "top_buys">("latest");
  const [cycleCount, setCycleCount] = useState(0);

  // Retained player names to strictly exclude from bottom ticker (only sold direct or via RTM are shown)
  const retainedNames = useMemo(() => {
    const set = new Set<string>();
    (allPlayers || []).forEach((p) => {
      if (p.status === "retained") set.add(p.name);
    });
    return set;
  }, [allPlayers]);

  // 1. Actual total number of sold players across the entire auction (excluding retentions)
  const actualTotalSold = useMemo(() => {
    return (allPlayers || []).filter((p) => p.status === "sold" && !retainedNames.has(p.name)).length;
  }, [allPlayers, retainedNames]);

  // 2. Build the list of up to the recent 7 sold players (Latest)
  const recentSales = useMemo(() => {
    const historyList: { playerName: string; teamId: string; amount: number }[] = [];
    const seen = new Set<string>();

    // Chronological sales from soldHistory (order of occurrence)
    if (soldHistory && soldHistory.length > 0) {
      soldHistory.forEach((item) => {
        if (item && item.playerName && item.teamId && !retainedNames.has(item.playerName)) {
          historyList.push(item);
          seen.add(item.playerName);
        }
      });
    }

    // Backfill from allPlayers for existing saved sessions
    (allPlayers || [])
      .filter((p) => p.status === "sold" && p.soldTo && !retainedNames.has(p.name) && !seen.has(p.name))
      .forEach((p) => {
        historyList.push({
          playerName: p.name,
          teamId: p.soldTo!,
          amount: p.soldFor || 0,
        });
        seen.add(p.name);
      });

    // Strictly return the recent 7 sold players
    return historyList.slice(-7);
  }, [soldHistory, allPlayers, retainedNames]);

  // Display newest sold player first in the LATEST stream
  const latestSales = useMemo(() => {
    return [...recentSales].reverse();
  }, [recentSales]);

  // 3. Build overall TOP 10 highest bid players sold (Top Buys)
  const topBuys = useMemo(() => {
    const allSoldMap = new Map<string, { playerName: string; teamId: string; amount: number }>();

    // Gather from soldHistory
    if (soldHistory && soldHistory.length > 0) {
      soldHistory.forEach((item) => {
        if (item && item.playerName && item.teamId && !retainedNames.has(item.playerName)) {
          allSoldMap.set(item.playerName, item);
        }
      });
    }

    // Gather from allPlayers
    (allPlayers || [])
      .filter((p) => p.status === "sold" && p.soldTo && !retainedNames.has(p.name))
      .forEach((p) => {
        if (!allSoldMap.has(p.name)) {
          allSoldMap.set(p.name, {
            playerName: p.name,
            teamId: p.soldTo!,
            amount: p.soldFor || 0,
          });
        }
      });

    const list = Array.from(allSoldMap.values());
    // Sort descending by amount (highest bids first)
    list.sort((a, b) => b.amount - a.amount);
    // Take overall top 10
    return list.slice(0, 10);
  }, [soldHistory, allPlayers, retainedNames]);

  const teamMap = useMemo(() => {
    const map = new Map<string, Team>();
    (teams || []).forEach((t) => map.set(t.id, t));
    return map;
  }, [teams]);

  // Reset to "latest" mode whenever a new player is sold or undone
  const saleFingerprint = recentSales.map((s) => `${s.playerName}-${s.amount}`).join("|");
  useEffect(() => {
    setMode("latest");
    setCycleCount(0);
  }, [saleFingerprint]);

  // Handler to cycle alternatively between LATEST and TOP BUYS on loop
  const handleAnimationEnd = useCallback(() => {
    setMode((prev) => (prev === "latest" ? "top_buys" : "latest"));
    setCycleCount((c) => c + 1);
  }, []);

  const currentList = mode === "latest" ? latestSales : topBuys;

  // Dynamic animation duration: steady, comfortable reading speed
  const durationSec = Math.max(15, 10 + currentList.length * 3.8);

  const animKey = `${mode}-${saleFingerprint}-${cycleCount}`;

  return (
    <div className={styles.bar}>
      {/* Header Badge: SOLD PLAYERS + High-Visibility Total Count */}
      <div className={styles.badge}>
        <span className={styles.pulseDot} />
        <span className={styles.badgeTitle}>SOLD PLAYERS</span>
        <span className={styles.badgeCount} title="Actual total players sold">
          {actualTotalSold}
        </span>
      </div>

      {/* Auto-scrolling ticker track */}
      <div className={styles.trackWrap}>
        {actualTotalSold === 0 ? (
          <div className={styles.emptyNotice}>
            <span><ZapIcon size={14} style={{ marginRight: 6, verticalAlign: "middle" }} />BIDDING WARS LIVE</span>
            <span className={styles.sep}>•</span>
            <span>No players sold yet</span>
            <span className={styles.sep}>•</span>
            <span>Latest sales &amp; Top Buys will autoscroll here on loop</span>
          </div>
        ) : (
          <div
            key={animKey}
            className={styles.tickerTrack}
            style={{ animationDuration: `${durationSec}s` }}
            onAnimationEnd={handleAnimationEnd}
          >
            {currentList.map((item, idx) => {
              const team = teamMap.get(item.teamId);
              const logo = team ? TEAM_LOGO_MAP[team.id] : null;
              const isFirstLatest = mode === "latest" && idx === 0;
              const isFirstTopBuy = mode === "top_buys" && idx === 0;

              return (
                <div key={`${mode}-${item.playerName}-${idx}`} className={styles.newsBit}>
                  {/* Mode Indicators on the first player */}
                  {isFirstLatest && (
                    <span className={styles.latestTag}>LATEST</span>
                  )}
                  {isFirstTopBuy && (
                    <span className={styles.topBuysTag}>
                      <TrophyIcon size={13} style={{ marginRight: 5, verticalAlign: "middle" }} />
                      TOP BUYS
                    </span>
                  )}

                  {/* Rank for Top Buys or hammer icon for other Latest sales */}
                  {mode === "top_buys" ? (
                    <span
                      className={
                        idx === 0
                          ? styles.rankGold
                          : idx === 1
                          ? styles.rankSilver
                          : idx === 2
                          ? styles.rankBronze
                          : styles.rankGeneral
                      }
                    >
                      #{idx + 1}
                    </span>
                  ) : !isFirstLatest ? (
                    <span className={styles.newsIcon}>
                      <GavelIcon size={12} style={{ verticalAlign: "middle" }} />
                    </span>
                  ) : null}

                  <span className={styles.playerName}>{item.playerName}</span>
                  <span className={styles.arrow}>
                    <ArrowRightIcon size={11} style={{ verticalAlign: "middle" }} />
                  </span>

                  <span
                    className={styles.teamTag}
                    style={{
                      color: team?.color || "#f5c542",
                      borderColor: team?.color ? `${team.color}66` : "rgba(245, 197, 66, 0.4)",
                    }}
                  >
                    {logo && (
                      <img
                        src={`/logos/${logo}`}
                        alt={item.teamId}
                        className={styles.teamLogo}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    )}
                    {item.teamId}
                  </span>

                  <span className={styles.soldAmt}>{formatCr(item.amount)}</span>
                  <span className={styles.sep}>◆</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
