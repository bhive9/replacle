"use client";

import { Box, Typography } from "@mui/material";
import { mono, tokens } from "@/theme";

interface LadderGoalProps {
  start: string;
  target: string;
  par: number;
}

/** One plain question line naming the puzzle. */
export default function LadderGoal({ start, target, par }: LadderGoalProps) {
  const word = {
    fontFamily: mono,
    fontWeight: 600,
    letterSpacing: "0.08em",
    color: tokens.ink,
  };

  return (
    <Box
      component="section"
      aria-label={copy.goalAria(start, target, par)}
      sx={{ textAlign: "center" }}
    >
      <Typography sx={{ fontSize: 14.5, lineHeight: 1.6, color: tokens.inkSecondary }}>
        {copy.goalLead}{" "}
        <Box component="span" sx={word}>
          {start.toUpperCase()}
        </Box>{" "}
        {copy.goalMiddle} <Box component="span" sx={word}>{target.toUpperCase()}</Box>{copy.goalEnd}
      </Typography>
    </Box>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  goalLead: "Can you go from",
  goalMiddle: "to",
  goalEnd: "?",
  goalAria: (start: string, target: string, par: number) =>
    `Puzzle from ${start.toUpperCase()} to ${target.toUpperCase()}, par ${par}`,
} as const;