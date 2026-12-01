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
      aria-label={`Puzzle from ${start.toUpperCase()} to ${target.toUpperCase()}, par ${par}`}
      sx={{ textAlign: "center" }}
    >
      <Typography sx={{ fontSize: 14.5, lineHeight: 1.6, color: tokens.inkSecondary }}>
        Can you go from{" "}
        <Box component="span" sx={word}>
          {start.toUpperCase()}
        </Box>{" "}
        to <Box component="span" sx={word}>{target.toUpperCase()}</Box>?
      </Typography>
    </Box>
  );
}
