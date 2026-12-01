"use client";

import { Box } from "@mui/material";
import { mono, tokens, onAccent } from "@/theme";

export type TileTone = "plain" | "changed" | "target" | "muted" | "bare";
export type TileSize = "xs" | "sm" | "md" | "lg";

const sizes: Record<TileSize, { minW: number; minH: number; font: number; radius: number }> = {
  xs: { minW: 24, minH: 30, font: 12, radius: 4 },
  sm: { minW: 26, minH: 32, font: 12, radius: 5 },
  md: { minW: 44, minH: 52, font: 22, radius: 6 },
  lg: { minW: 60, minH: 72, font: 32, radius: 6 },
};

const tones: Record<TileTone, object> = {
  plain: {
    backgroundColor: tokens.tile,
    border: "1px solid " + tokens.tileBorder,
    color: tokens.ink,
  },
  changed: {
    backgroundColor: tokens.accent,
    border: "1px solid " + tokens.accent,
    color: onAccent,
  },
  target: {
    backgroundColor: tokens.tile,
    border: "1px solid " + tokens.tileBorder,
    borderBottomWidth: 3,
    borderBottomColor: tokens.accent,
    color: tokens.accentLetter,
  },
  muted: {
    backgroundColor: tokens.raised,
    border: "1px solid " + tokens.hairline,
    color: tokens.inkMuted,
  },
  bare: {
    backgroundColor: tokens.tile,
    border: "none",
    color: tokens.ink,
  },
};

interface LetterTileProps {
  letter: string;
  tone?: TileTone;
  size?: TileSize;
  /** Tiles are decorative when a parent already names the word. */
  decorative?: boolean;
}

/** One four-letter word tile. Charcoal at rest, brand blue only where a letter changed. */
export default function LetterTile({
  letter,
  tone = "plain",
  size = "md",
  decorative = true,
}: LetterTileProps) {
  const s = sizes[size];
  return (
    <Box
      component="span"
      data-tile=""
      aria-hidden={decorative ? "true" : undefined}
      sx={{
        width: { xs: s.minW, sm: s.minW + (size === "lg" ? 12 : size === "md" ? 8 : 0) },
        height: { xs: s.minH, sm: s.minH + (size === "lg" ? 10 : size === "md" ? 8 : 0) },
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        borderRadius: `${s.radius}px`,
        fontFamily: mono,
        fontSize: { xs: s.font, sm: s.font + (size === "lg" ? 4 : size === "md" ? 2 : 1) },
        fontWeight: 600,
        lineHeight: 1,
        letterSpacing: "0.02em",
        ...tones[tone],
      }}
    >
      {letter.toUpperCase()}
    </Box>
  );
}

/** A row of tiles for one four-letter word. */
export function TileRow({
  word,
  tone = "plain",
  size = "md",
  changedIndex = -1,
  gap = 0.5,
}: {
  word: string;
  tone?: TileTone;
  size?: TileSize;
  changedIndex?: number;
  gap?: number;
}) {
  return (
    <Box component="span" sx={{ display: "inline-flex", gap, alignItems: "center" }}>
      {word.split("").map((letter, i) => (
        <LetterTile
          key={`${letter}-${i}`}
          letter={letter}
          tone={tone === "plain" && i === changedIndex ? "changed" : tone}
          size={size}
        />
      ))}
    </Box>
  );
}
