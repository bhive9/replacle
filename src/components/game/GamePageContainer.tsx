"use client";

import { Box } from "@mui/material";
import type { ReactNode } from "react";

/**
 * Immersive game frame: the board owns the remaining height, history scrolls
 * inside it.
 *
 * On phones the frame is exactly one viewport tall and nothing scrolls at the
 * page level. When the system keyboard opens it shrinks the viewport, and a
 * scrolling page would chase the focused field and slide the puzzle out of
 * sight. A fixed-height frame instead reflows in place: the board stays put
 * and the history gets shorter.
 */
export default function GamePageContainer({ children }: { children: ReactNode }) {
  return (
    <Box
      component="main"
      sx={{
        height: "100dvh",
        display: "flex",
        flexDirection: "column",
        // With the keyboard open there is not always room for every rung. The
        // page scrolls as a last resort so the composer can never end up
        // hidden behind the keyboard.
        overflowX: "hidden",
        overflowY: "auto",
        overscrollBehaviorY: "contain",
        backgroundColor: "background.default",
        px: { xs: 2, sm: 3, lg: 4 },
        py: { xs: 1.5, sm: 2 },
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 1120,
          mx: "auto",
          flex: 1,
          // Lets the child that owns scrolling shrink instead of overflowing.
          minHeight: 0,
          // Children keep their natural height when space runs out; the page
          // above scrolls rather than squeezing the goal out of shape.
          "& > *": { flexShrink: 0 },
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
