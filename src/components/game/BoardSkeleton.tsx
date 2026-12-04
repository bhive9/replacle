"use client";

import { Box, Skeleton, Typography } from "@mui/material";
import { tokens } from "@/theme";

const visuallyHidden = {
  position: "absolute",
  width: "0.0625rem",
  height: "0.0625rem",
  margin: "-0.0625rem",
  padding: 0,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
} as const;

const shimmer = { backgroundColor: tokens.raised } as const;

/**
 * Loading placeholder shaped like the playing board: goal line, current word,
 * history strip, and the move composer, so the swap to the real board does
 * not shift the layout.
 */
export default function BoardSkeleton({ label = copy.loadingAnnouncement }: { label?: string }) {
  return (
    <Box
      role="status"
      sx={{
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        maxWidth: 720,
        mx: "auto",
      }}
    >
      <Box component="section" aria-label={copy.boardAria} sx={{ width: "100%", display: "flex", flexDirection: "column" }}>
        {/* Toolbar row: mode context on the left, action on the right */}
        <Box sx={{ pt: 1, flexShrink: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5 }}>
            <Skeleton animation="wave" variant="rounded" width={72} height={18} sx={{ borderRadius: "6px", ...shimmer }} />
            <Skeleton animation="wave" variant="rounded" width={84} height={36} sx={{ borderRadius: "10px", ...shimmer }} />
          </Box>
          <Box aria-hidden="true" sx={{ height: "1px", backgroundColor: tokens.hairline, my: 1.5 }} />

          {/* Goal line: "Can you go from X to Y?" */}
          <Box sx={{ display: "flex", justifyContent: "center", py: 0.5 }}>
            <Skeleton animation="wave" variant="rounded" width="58%" height={22} sx={{ borderRadius: "6px", ...shimmer }} />
          </Box>
        </Box>

        {/* Current word: the four big tiles */}
        <Box sx={{ px: { xs: 0, sm: 1 }, py: 2.25, flexShrink: 0, display: "flex", justifyContent: "center", gap: 0.75 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton
              key={i}
              data-testid="skeleton-tile"
              animation="wave"
              variant="rounded"
              sx={{ width: 44, height: 52, borderRadius: "6px", ...shimmer }}
            />
          ))}
        </Box>

        {/* History strip: header with stat chips, then an empty-ladder note */}
        <Box sx={{ flex: 1, minHeight: { xs: 140, lg: 120 }, py: 2, display: "flex", flexDirection: "column" }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, px: { xs: 1, sm: 2 } }}>
            <Skeleton animation="wave" variant="rounded" width={64} height={16} sx={{ borderRadius: "6px", ...shimmer }} />
            <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
              <Skeleton animation="wave" variant="rounded" width={62} height={20} sx={{ borderRadius: "6px", ...shimmer }} />
              <Skeleton animation="wave" variant="rounded" width={48} height={20} sx={{ borderRadius: "6px", ...shimmer }} />
              <Skeleton animation="wave" variant="circular" width={40} height={40} sx={shimmer} />
            </Box>
          </Box>
          <Box sx={{ flex: 1, display: "grid", placeItems: "center" }}>
            <Skeleton animation="wave" variant="rounded" width={120} height={18} sx={{ borderRadius: "6px", ...shimmer }} />
          </Box>
        </Box>

        {/* Move composer: input and submit button */}
        <Box sx={{ py: 2, borderTop: "1px solid " + tokens.hairline, flexShrink: 0, display: "flex", gap: 1, alignItems: "stretch" }}>
          <Skeleton animation="wave" variant="rounded" sx={{ flex: 1, height: 52, borderRadius: "10px", ...shimmer }} />
          <Skeleton animation="wave" variant="rounded" sx={{ width: 52, height: 52, borderRadius: "10px", flexShrink: 0, ...shimmer }} />
        </Box>
      </Box>

      <Typography variant="caption" sx={visuallyHidden}>
        {label}
      </Typography>
    </Box>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  loadingAnnouncement: "Shuffling a puzzle...",
  boardAria: "Letter Hop board",
} as const;