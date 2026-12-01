"use client";

import { Box } from "@mui/material";
import type { ReactNode } from "react";

/**
 * Immersive game frame: full-height paper on desktop, roomy scroll on mobile.
 * The board owns the remaining height; history scrolls inside it.
 */
export default function GamePageContainer({ children }: { children: ReactNode }) {
  return (
    <Box
      component="main"
      sx={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "background.default",
        px: { xs: 2, sm: 3, lg: 4 },
        py: { xs: 1.5, sm: 2 },
        "@media (min-width: 1200px) and (min-height: 760px)": {
          height: "100dvh",
          overflow: "hidden",
        },
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 1120,
          mx: "auto",
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}