"use client";
import React, { useEffect, useState } from "react";
import { AuctionPlayer, formatCr } from "@/data/players";
import { Team } from "@/data/teams";
import { UndoIcon } from "@/components/Icons";
import styles from "./UndoSellButton.module.css";

const DURATION = 10; // seconds

interface Props {
  soldPlayer: AuctionPlayer;
  soldTeam: Team | null;
  /** Unique key — changes each time a new player is sold, restarting the timer */
  saleKey: string;
  onUndo: () => void;
  onExpire?: () => void;
}

export default function UndoSellButton({ soldPlayer, soldTeam, saleKey, onUndo, onExpire }: Props) {
  const [timeLeft, setTimeLeft] = useState(DURATION);

  // Reset and restart timer each time a new sale occurs
  useEffect(() => {
    setTimeLeft(DURATION);

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [saleKey]);

  // When timer reaches 0, notify parent safely via effect
  useEffect(() => {
    if (timeLeft === 0) {
      onExpire?.();
    }
  }, [timeLeft, onExpire]);

  if (timeLeft <= 0) return null;

  // SVG countdown ring params
  const R = 20;
  const CIRCUMFERENCE = 2 * Math.PI * R;
  const progress = timeLeft / DURATION; // 1 → 0
  const dashOffset = CIRCUMFERENCE * (1 - progress);
  // Colour shifts from green → amber → red as time runs out
  const ringColor =
    timeLeft > 6 ? "#22c55e" : timeLeft > 3 ? "#f59e0b" : "#ef4444";

  return (
    <div className={styles.wrapper} role="alert" aria-live="polite">
      <button className={styles.btn} onClick={onUndo} title="Undo last sale">
        {/* SVG countdown ring */}
        <svg className={styles.ring} viewBox="0 0 48 48" width={48} height={48}>
          {/* Background track */}
          <circle
            cx="24" cy="24" r={R}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="4"
          />
          {/* Animated arc */}
          <circle
            cx="24" cy="24" r={R}
            fill="none"
            stroke={ringColor}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 24 24)"
            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s ease" }}
          />
          {/* Countdown number */}
          <text
            x="24" y="29"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill={ringColor}
            style={{ transition: "fill 0.5s ease" }}
          >
            {timeLeft}
          </text>
        </svg>

        <div className={styles.label}>
          <span className={styles.undoIcon}>
            <UndoIcon size={16} />
          </span>
          <div className={styles.text}>
            <span className={styles.title}>UNDO SALE</span>
            <span className={styles.sub}>
              {soldPlayer.name}
              {soldTeam ? ` to ${soldTeam.id}` : ""}
              {soldPlayer.soldFor ? ` · ${formatCr(soldPlayer.soldFor)}` : ""}
            </span>
          </div>
        </div>
      </button>
    </div>
  );
}
