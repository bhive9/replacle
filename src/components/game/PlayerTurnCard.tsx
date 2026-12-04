"use client";

import { Box, Paper, Typography } from "@mui/material";
import TurnCountdown from "@/components/TurnCountdown";
import { display, mono, tokens } from "@/theme";

interface PlayerTurnCardProps {
  players: [string, string];
  currentPlayer: 1 | 2;
  turnStartTime: number | null;
  onTimeout?: () => void;
  tickMs?: number;
  rounding?: "floor" | "ceil";
  /** Extra line under the player list, e.g. a waiting or pass-the-device note. */
  note?: string | null;
  /** Which seat the person reading the screen occupies, for remote games. */
  viewer?: 1 | 2;
}

/** Turn, clock and both players in one quiet side-panel block. */
export default function PlayerTurnCard({
  players,
  currentPlayer,
  turnStartTime,
  onTimeout,
  tickMs = 1000,
  rounding = "floor",
  note,
  viewer,
}: PlayerTurnCardProps) {
  const name = players[currentPlayer - 1];

  return (
    <Paper
      component="section"
      aria-label={copy.turnAria}
      sx={{
        p: 2.5,
        borderRadius: "12px",
        border: "1px solid " + tokens.hairline,
        backgroundColor: tokens.surface,
        flexShrink: 0,
      }}
    >
      <Typography sx={{ fontFamily: mono, fontSize: 10, letterSpacing: "0.04em", color: tokens.inkMuted }}>
        {copy.nowPlaying}
      </Typography>
      <Box sx={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 2, mt: 0.5 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="p"
            sx={{
              fontFamily: display,
              fontSize: 26,
              fontWeight: 600,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              color: tokens.ink,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {name}
          </Typography>
          <Typography sx={{ fontSize: 12, color: tokens.inkSecondary, mt: 0.25 }}>
            {copy.seatLine(currentPlayer)}
          </Typography>
        </Box>
        <Box sx={{ flex: 1, minWidth: 88, textAlign: "right" }}>
          <TurnCountdown
            key={turnStartTime ?? "no-turn"}
            turnStartTime={turnStartTime}
            tickMs={tickMs}
            rounding={rounding}
            onTimeout={onTimeout}
            showBar
          />
        </Box>
      </Box>

      <Box sx={{ mt: 2, pt: 1.5, borderTop: "1px solid " + tokens.hairline }}>
        {players.map((player, i) => {
          const active = i + 1 === currentPlayer;
          return (
            <Box
              key={`${player}-${i}`}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                minHeight: 30,
                color: active ? tokens.ink : tokens.inkSecondary,
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  backgroundColor: active ? tokens.primary : "transparent",
                  border: active ? "none" : "1px solid " + tokens.hairlineStrong,
                  flexShrink: 0,
                }}
              />
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: active ? 600 : 400,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  flex: 1,
                }}
              >
                {player}
              </Typography>
              <Typography
                sx={{
                  fontFamily: mono,
                  fontSize: 10,
                  color: viewer ? tokens.inkMuted : active ? tokens.accentInk : tokens.inkMuted,
                }}
              >
                {viewer ? (i + 1 === viewer ? copy.seatSelf : copy.seatOpponent) : active ? copy.seatActive : copy.seatIdle}
              </Typography>
            </Box>
          );
        })}
      </Box>

      {note ? (
        <Typography sx={{ mt: 1.5, fontSize: 12, lineHeight: 1.5, color: tokens.inkSecondary }}>
          {note}
        </Typography>
      ) : null}
    </Paper>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  turnAria: "Turn",
  nowPlaying: "Now playing",
  seatLine: (playerNumber: number) => `Player ${playerNumber} of 2`,
  seatSelf: "you",
  seatOpponent: "opponent",
  seatActive: "playing",
  seatIdle: "waiting",
} as const;