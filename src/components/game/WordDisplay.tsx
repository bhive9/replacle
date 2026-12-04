"use client";

import { Box } from "@mui/material";
import { TileRow, TileSize } from "@/components/game/LetterTile";
import { changedLetterIndex } from "@/lib/letter-diff";

interface WordDisplayProps {
  word: string;
  /** Previous rung, used to highlight the one letter that changed. */
  previous?: string;
  /** Set false to render all tiles in the plain tone. */
  highlightChanged?: boolean;
  /** Tile size for the tiles variant. */
  size?: TileSize;
}

/** The current rung: four letter tiles, with the changed letter highlighted by default. */
export default function WordDisplay({ word, previous, highlightChanged = true, size = "lg" }: WordDisplayProps) {
  const changed = highlightChanged && previous ? changedLetterIndex(previous, word) : -1;

  return (
    <Box component="section" aria-label={copy.currentWordAria(word)} sx={{ textAlign: "center", py: { xs: 0.5, sm: 0.75 } }}>
      <Box sx={{ display: "flex", justifyContent: "center" }}>
        <TileRow word={word} size={size} changedIndex={changed} gap={0.75} />
      </Box>
    </Box>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  currentWordAria: (word: string) => `Current word ${word.toUpperCase()}`,
} as const;