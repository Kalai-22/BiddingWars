"use client";
import React, { useState } from "react";
import { AuctionConfig } from "@/hooks/useAuction";
import ThemeToggle from "@/components/ThemeToggle";
import { DownloadIcon, ArrowRightIcon } from "@/components/Icons";
import styles from "./SetupScreen.module.css";

interface Props {
  onStart: (config: AuctionConfig) => void;
  hasSaved: boolean;
  onResume: () => void;
}

export default function SetupScreen({ onStart, hasSaved, onResume }: Props) {
  const [purse, setPurse] = useState(125);
  const [maxSquad, setMaxSquad] = useState(25);
  const [minSquad, setMinSquad] = useState(18);
  const [maxOverseas, setMaxOverseas] = useState(8);

  return (
    <div className={styles.root}>
      <div className={styles.bgGlow} />
      <div className={styles.bgGlow2} />
      <div className={styles.card}>
        <div className={styles.logoRow}>
          <img src="/bidding-wars-logo.jpg" alt="BIDDING WARS" className={styles.brandLogo} />
          <div style={{ flex: 1 }}>
            <h1 className={styles.title}>BIDDING WARS</h1>
            <p className={styles.subtitle}>Cricket&apos;s Craziest Auction Ride</p>
          </div>
          <ThemeToggle />
        </div>

        <div className={styles.divider} />

        <h2 className={styles.sectionTitle}>Auction Budget & Squad Settings</h2>
        <div className={styles.configGrid}>
          {[
            { label: "Purse (₹ Cr)", val: purse, set: setPurse, min: 50, max: 300 },
            { label: "Max Squad", val: maxSquad, set: setMaxSquad, min: 15, max: 30 },
            { label: "Min Squad", val: minSquad, set: setMinSquad, min: 10, max: 25 },
            { label: "Max Overseas", val: maxOverseas, set: setMaxOverseas, min: 4, max: 10 },
          ].map((f) => (
            <label key={f.label} className={styles.configItem}>
              <span className={styles.configLabel}>{f.label}</span>
              <input
                type="number"
                className={styles.input}
                value={f.val}
                min={f.min}
                max={f.max}
                onChange={(e) => f.set(Number(e.target.value))}
              />
            </label>
          ))}
        </div>

        <div className={styles.actions}>
          <button
            className={styles.startBtn}
            onClick={() =>
              onStart({
                initialPurseCr: purse,
                maxSquad,
                minSquad,
                maxOverseas,
                retentionsEnabled: true,
                maxRetentions: 3,
                rtmEnabled: true,
                maxRtm: 2,
              })
            }
          >
            Proceed to Retentions
            <ArrowRightIcon size={14} style={{ marginLeft: 6, verticalAlign: "middle" }} />
          </button>
          {hasSaved && (
            <button className={styles.resumeBtn} onClick={onResume}>
              Resume Saved Session
            </button>
          )}
          <a
            href="/IPL_2026_Players_Auction_List.xlsx"
            download="IPL_2026_Players_Auction_List.xlsx"
            className={styles.resumeBtn}
            style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "8px" }}
            title="Download Excel sheet with all 269 players organized in sets"
          >
            <DownloadIcon size={16} />
            Download Players Excel (269)
          </a>
        </div>

        <div className={styles.stats}>
          <div className={styles.statItem}>
            <span className={styles.statNum}>269</span>
            <span className={styles.statLbl}>Total Players</span>
          </div>
          <div className={styles.statDiv} />
          <div className={styles.statItem}>
            <span className={styles.statNum}>10</span>
            <span className={styles.statLbl}>Franchises</span>
          </div>
          <div className={styles.statDiv} />
          <div className={styles.statItem}>
            <span className={styles.statNum}>Max 3</span>
            <span className={styles.statLbl}>Retentions</span>
          </div>
          <div className={styles.statDiv} />
          <div className={styles.statItem}>
            <span className={styles.statNum}>₹{purse}Cr</span>
            <span className={styles.statLbl}>Starting Purse</span>
          </div>
        </div>
      </div>
    </div>
  );
}
