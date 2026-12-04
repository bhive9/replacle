"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Typography } from "@mui/material";
import { TURN_TIME_LIMIT } from "@/lib/game-logic";
import { mono, tokens } from "@/theme";

interface TurnCountdownProps {
  /** Epoch ms the current turn started, or null when no turn is active. */
  turnStartTime: number | null;
  /** Milliseconds between ticks. Local games tick per second; remote every 250ms. */
  tickMs?: number;
  /** Remote shows ceil(remaining) (a "30s" until the first tick), local floor. */
  rounding?: "floor" | "ceil";
  onTimeout?: () => void;
  suffix?: string;
  /** Draw the draining turn bar under the number. */
  showBar?: boolean;
  /** Small inline number for toolbar rows. */
  compact?: boolean;
}

function remainingFor(turnStartTime: number, rounding: "floor" | "ceil"): number {
  const elapsedSeconds = (Date.now() - turnStartTime) / 1000;
  const remaining = TURN_TIME_LIMIT - elapsedSeconds;
  return Math.max(0, rounding === "ceil" ? Math.ceil(remaining) : Math.floor(remaining));
}

/**
 * Self-contained countdown display. Owning the ticking state locally keeps the
 * per-second (or 250ms) re-render scoped to this component instead of the whole
 * game page.
 */
export default function TurnCountdown({
  turnStartTime,
  tickMs = 1000,
  rounding = "floor",
  onTimeout,
  suffix = copy.secondsSuffix,
  showBar = false,
  compact = false,
}: TurnCountdownProps) {
  const [remaining, setRemaining] = useState(() =>
    turnStartTime === null ? TURN_TIME_LIMIT : remainingFor(turnStartTime, rounding)
  );

  // onTimeout is kept in a ref so a new callback identity does not restart the interval.
  const onTimeoutRef = useRef(onTimeout);
  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  });

  useEffect(() => {
    if (turnStartTime === null) return;
    const interval = setInterval(() => {
      const next = remainingFor(turnStartTime, rounding);
      setRemaining(next);
      if (next <= 0) {
        clearInterval(interval);
        onTimeoutRef.current?.();
      }
    }, tickMs);
    return () => clearInterval(interval);
  }, [turnStartTime, tickMs, rounding]);

  const low = remaining <= 10;
  const percent = Math.max(0, Math.min(100, (remaining / TURN_TIME_LIMIT) * 100));

  return (
    <Box sx={{ minWidth: 0, width: showBar ? "100%" : undefined }}>
      <Typography
        component="span"
        role="timer"
        aria-live="off"
        sx={{
          display: "inline-block",
          fontFamily: mono,
          fontSize: compact ? 13 : { xs: 28, sm: 34 },
          fontWeight: 600,
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: "-0.02em",
          color: low ? tokens.danger : tokens.ink,
        }}
      >
        {remaining}
        {suffix}
      </Typography>
      {showBar ? (
        <Box
          role="progressbar"
          aria-label={copy.timeRemainingAria}
          aria-valuemin={0}
          aria-valuemax={TURN_TIME_LIMIT}
          aria-valuenow={remaining}
          sx={{
            mt: 1,
            height: 4,
            width: "100%",
            borderRadius: 999,
            backgroundColor: tokens.hairline,
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              width: "100%",
              height: "100%",
              backgroundColor: low ? tokens.danger : tokens.primary,
              borderRadius: 999,
              transform: `scaleX(${percent / 100})`,
              transformOrigin: "left center",
              transition: "transform 250ms linear, background-color 180ms ease",
            }}
          />
        </Box>
      ) : null}
    </Box>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  secondsSuffix: "s",
  timeRemainingAria: "Time remaining",
} as const;