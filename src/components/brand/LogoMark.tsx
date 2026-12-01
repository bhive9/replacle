"use client";

import { Box } from "@mui/material";

// Primary navy — the same tone as the input's border.
const NAVY = "#263D5B";

/**
 * The app mark: one filled letter tile and one empty tile behind it —
 * a letter being replaced. Simple flat geometry, no gradients.
 */
export default function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <Box
      component="svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      sx={{ display: "block", flexShrink: 0 }}
    >
      {/* Empty tile behind, upper right */}
      <rect
        x="11.25"
        y="4.25"
        width="16.5"
        height="16.5"
        rx="4.5"
        fill="none"
        stroke={NAVY}
        strokeWidth="2.5"
      />
      {/* Filled tile in front, lower left, carrying the letter */}
      <rect x="4" y="11" width="17" height="17" rx="4.5" fill={NAVY} />
      <text
        x="12.5"
        y="23.7"
        textAnchor="middle"
        fontFamily="var(--font-sans), sans-serif"
        fontWeight="800"
        fontSize="11.5"
        fill="#ffffff"
      >
        R
      </text>
    </Box>
  );
}
