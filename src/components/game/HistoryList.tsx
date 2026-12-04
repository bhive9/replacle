"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import { display, mono, tokens } from "@/theme";

interface HistoryListProps {
  history: string[];
  /** Optional control rendered at the far right of the header row. */
  headerAction?: ReactNode;
  /** "alternating" credits moves to the two players; "linear" labels rungs. */
  layout?: "alternating" | "linear";
  /** Player names for the two-player attribution. */
  players?: [string, string];
}

/**
 * The ladder feed. Every rung is its word in mono. A single text node keeps
 * the word screen-reader friendly and selectable.
 */
export default function HistoryList({
  history,
  headerAction,
  players,
}: HistoryListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  // With two players, rungs alternate sides: the start word sits centred, then
  // player 1's moves left and player 2's moves right.
  const alternate = players !== undefined;
  const sideFor = (i: number) => (i === 0 ? "center" : (i - 1) % 2 === 0 ? "left" : "right");

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  return (
    <Box sx={{ flexGrow: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1, flexShrink: 0 }}>
        <HistoryRoundedIcon aria-hidden="true" sx={{ fontSize: 16, color: tokens.inkMuted }} />
        <Typography
          component="h2"
          sx={{ fontFamily: mono, fontSize: 11, letterSpacing: "0.04em", color: tokens.inkSecondary, fontWeight: 500 }}
        >
          {copy.heading}
        </Typography>
        {headerAction ? (
          <Box sx={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 0.5 }}>
            {headerAction}
          </Box>
        ) : null}
      </Box>

      <Box
        ref={scrollRef}
        role="log"
        aria-label={copy.historyAria}
        tabIndex={0}
        sx={{
          flexGrow: 1,
          minHeight: 0,
          overflowY: "auto",
          pr: 0.5,
          display: "flex",
          flexDirection: "column",
          gap: 0.25,
          borderRadius: "8px",
          "&:focus-visible": { outline: "2px solid " + tokens.primary, outlineOffset: 2 },
        }}
      >
        {history.map((word, i) => {
          const latest = i === history.length - 1;
          return (
            <Box
              key={`${word}-${i}`}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent:
                  alternate && sideFor(i) === "right"
                    ? "flex-end"
                    : alternate && sideFor(i) === "center"
                      ? "center"
                      : "flex-start",
                width: "100%",
                minHeight: 40,
                px: 0.5,
                borderRadius: "6px",
              }}
            >
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  fontFamily: mono,
                  fontSize: { xs: 17, sm: 19 },
                  fontWeight: latest ? 700 : 500,
                  letterSpacing: "0.13em",
                  lineHeight: 1.2,
                  px: 0.5,
                  py: 0.25,
                  color: tokens.ink,
                }}
              >
                <Box component="span">{word.toUpperCase()}</Box>
              </Box>
            </Box>
          );
        })}

        {history.length <= 1 ? (
          <Box
            sx={{
              flex: 1,
              minHeight: 96,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.5,
              px: 2,
              py: 3,
              textAlign: "center",
            }}
          >
            <Typography sx={{ fontFamily: display, fontSize: 16, fontWeight: 500, color: tokens.inkSecondary }}>
              {copy.emptyTitle}
            </Typography>
            <Typography sx={{ fontSize: 12, lineHeight: 1.5, color: tokens.inkMuted, maxWidth: "34ch" }}>
              {copy.emptyBody}
            </Typography>
          </Box>
        ) : null}
      </Box>
    </Box>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  heading: "History",
  historyAria: "Move history",
  emptyTitle: "No moves yet",
  emptyBody: "Your rungs land in this list",
} as const;