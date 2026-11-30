"use client";
import React, { useState, useEffect } from "react";
import { Team, TEAM_LOGO_MAP } from "@/data/teams";
import { formatCr, AuctionPlayer } from "@/data/players";
import { GavelIcon, CrossIcon } from "@/components/Icons";
import { AuctionConfig, getTeamMaxRtm } from "@/hooks/useAuction";
import UpcomingPlayers from "./UpcomingPlayers";
import styles from "./BidPanel.module.css";

interface Props {
  currentBid: number;
  leadingTeam: string | null;
  teams: Team[];
  basePrice: number;
  currentSet?: string;
  config?: AuctionConfig;
  upcomingPlayers?: AuctionPlayer[];
  onSelectPlayer?: (player: AuctionPlayer) => void;
  onRaiseBid: (teamId: string, amount: number, isAbsolute?: boolean) => void;
  onSell: (isRtm?: boolean) => void;
  onUnsold: () => void;
  onFinish?: () => void;
  totalSold?: number;
  totalUnsold?: number;
  totalPending?: number;
  onReset?: () => void;
  userRole?: "auctioneer" | "manager" | "viewer";
}

export default function BidPanel({
  currentBid,
  leadingTeam,
  teams,
  basePrice,
  currentSet,
  config,
  upcomingPlayers = [],
  onSelectPlayer,
  onRaiseBid,
  onSell,
  onUnsold,
  userRole = "auctioneer",
}: Props) {
  const isAuctioneer = userRole === "auctioneer";
  // Exact bid in Cr (defaults to currentBid in Cr)
  const [exactBidStr, setExactBidStr] = useState<string>(() =>
    (currentBid / 100).toFixed(2).replace(/\.00$/, "")
  );
  const [selectedTeam, setSelectedTeam] = useState<string>(leadingTeam || "");
  const [isRtm, setIsRtm] = useState(false);

  // Sync exactBidStr when currentBid changes from parent (e.g. next player, jump, undo)
  useEffect(() => {
    setExactBidStr((currentBid / 100).toFixed(2).replace(/\.00$/, ""));
    setIsRtm(false);
  }, [currentBid]);

  // Sync selectedTeam when leadingTeam changes from parent
  useEffect(() => {
    setSelectedTeam(leadingTeam || "");
  }, [leadingTeam]);

  const selTeamObj = teams.find((t) => t.id === selectedTeam);

  // RTM logic: Check if enabled and if the selected team has exhausted RTM cards
  const rtmEnabled = config?.rtmEnabled ?? true;
  const teamMaxRtm = selTeamObj && config ? getTeamMaxRtm(selTeamObj, config) : 0;
  const rtmUsed = selTeamObj?.rtmUsed ?? 0;
  const hasExhaustedRtm = rtmUsed >= teamMaxRtm;
  const isRtmDisabled = !rtmEnabled || !selectedTeam || teamMaxRtm === 0 || hasExhaustedRtm;

  // Target bid in Lakhs based on exact input
  const parsedCr = parseFloat(exactBidStr);
  const targetBidLakhs = !isNaN(parsedCr) && parsedCr > 0 ? Math.round(parsedCr * 100) : 0;

  const handlePriceChange = (valStr: string) => {
    setExactBidStr(valStr);
    const parsed = parseFloat(valStr);
    if (!isNaN(parsed) && parsed >= 0) {
      const newLakhs = Math.round(parsed * 100);
      if (selectedTeam) {
        const teamObj = teams.find((t) => t.id === selectedTeam);
        if (teamObj && newLakhs <= teamObj.purse) {
          onRaiseBid(selectedTeam, newLakhs, true);
        }
      }
    }
  };

  const handleTeamChange = (teamId: string) => {
    setSelectedTeam(teamId);
    if (teamId) {
      onRaiseBid(teamId, targetBidLakhs, true);
    }
  };

  return (
    <div className={styles.panel}>
      {/* Upcoming Players in Same Set (Max 10 in 2 columns of 5) */}
      {currentSet && upcomingPlayers && upcomingPlayers.length > 0 && (
        <UpcomingPlayers
          currentSet={currentSet}
          players={upcomingPlayers}
          onSelectPlayer={onSelectPlayer}
          interactive={isAuctioneer}
        />
      )}

      {/* Role Notice for Viewer / Manager */}
      {!isAuctioneer && (
        <div className={styles.roleBanner}>
          <span className={styles.roleBannerTag}>
            {userRole === "viewer" ? "VIEWER MODE" : "MANAGER MODE"}
          </span>
          <span>
            {userRole === "viewer"
              ? "Spectator live broadcast. Click franchises on the sidebar to view squads."
              : "Bidding & Gavel actions are restricted to the Auctioneer role."}
          </span>
        </div>
      )}

      {/* Exact Bid Controller */}
      <div className={styles.customBidControl}>
        <div className={styles.customBidHeader}>
          <span className={styles.customBidTitle}>EXACT BID AMOUNT</span>
          <span className={styles.basePriceHint}>Base: {formatCr(basePrice)}</span>
        </div>

        <div className={styles.inputRow}>
          <div className={styles.inputWrap}>
            <span className={styles.inputPrefix}>₹</span>
            <input
              type="number"
              step="any"
              className={styles.customInput}
              value={exactBidStr}
              onChange={(e) => handlePriceChange(e.target.value)}
              onWheel={(e) => e.currentTarget.blur()}
              placeholder="0.00"
              disabled={!isAuctioneer}
            />
            <span className={styles.inputSuffix}>Cr</span>
          </div>
        </div>

        <div className={styles.nextBidBanner}>
          <div className={styles.enteredTextWrap}>
            Entered Amount: <b style={{ color: "#f5c542" }}>{formatCr(targetBidLakhs)}</b>
          </div>

          <label
            className={`${styles.rtmWrap} ${isRtmDisabled || !isAuctioneer ? styles.rtmDisabled : ""} ${isRtm && !isRtmDisabled && isAuctioneer ? styles.rtmActive : ""}`}
            title={
              !isAuctioneer
                ? "Bidding gavel is operated by the Auctioneer"
                : !rtmEnabled
                ? "RTM is disabled in Pre-Auction Settings"
                : !selectedTeam
                ? "Select a franchise below to enable RTM"
                : teamMaxRtm === 0
                ? `${selectedTeam} has 0 RTM cards available (full retentions used)`
                : hasExhaustedRtm
                ? `${selectedTeam} has used all ${teamMaxRtm} RTM cards`
                : `Right to Match (${selectedTeam}: ${teamMaxRtm - rtmUsed} of ${teamMaxRtm} RTM cards left)`
            }
          >
            <input
              type="checkbox"
              className={styles.rtmCheckbox}
              checked={isRtm && !isRtmDisabled && isAuctioneer}
              disabled={isRtmDisabled || !isAuctioneer}
              onChange={(e) => setIsRtm(e.target.checked)}
            />
            <span className={styles.rtmText}>
              RTM
              {selectedTeam && rtmEnabled && (
                <span className={styles.rtmCountBadge}>
                  {Math.max(0, teamMaxRtm - rtmUsed)} left
                </span>
              )}
            </span>
          </label>
        </div>
      </div>

      {/* Blank Menu to Select the Team */}
      <div className={styles.teamSelectSection}>
        <label className={styles.teamSelectLabel}>SELECT WINNING FRANCHISE / TEAM</label>
        <div className={styles.teamSelectWrap}>
          <select
            className={styles.teamSelect}
            value={selectedTeam}
            onChange={(e) => handleTeamChange(e.target.value)}
            disabled={!isAuctioneer}
          >
            <option value="">-- Select Franchise / Team --</option>
            {teams.map((team) => {
              const canAfford = targetBidLakhs <= team.purse;
              return (
                <option
                  key={team.id}
                  value={team.id}
                  disabled={!canAfford}
                >
                  {team.name} ({team.id}) — {formatCr(team.purse)} left {!canAfford ? "(Purse Exceeded)" : ""}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Gavel Action Buttons */}
      <div className={styles.actions}>
        <button
          className={styles.sellBtn}
          disabled={!leadingTeam || !isAuctioneer}
          onClick={() => {
            onSell(isRtm && !isRtmDisabled);
            setSelectedTeam("");
            setIsRtm(false);
          }}
          title={
            !isAuctioneer
              ? "Action restricted to Auctioneer"
              : !leadingTeam
              ? "Select a franchise first to sell"
              : isRtm && !isRtmDisabled
              ? `Sell to ${leadingTeam} via RTM for ${formatCr(currentBid)}`
              : `Sell to ${leadingTeam} for ${formatCr(currentBid)}`
          }
        >
          <GavelIcon size={18} style={{ marginRight: 6, verticalAlign: "middle" }} />
          {isRtm && !isRtmDisabled ? "SOLD VIA RTM!" : "SOLD!"}
        </button>
        <button
          className={styles.unsoldBtn}
          disabled={!isAuctioneer}
          onClick={() => {
            onUnsold();
            setSelectedTeam("");
            setIsRtm(false);
          }}
          title={!isAuctioneer ? "Action restricted to Auctioneer" : undefined}
        >
          <CrossIcon size={15} style={{ marginRight: 6, verticalAlign: "middle" }} />
          UNSOLD
        </button>
      </div>
    </div>
  );
}
