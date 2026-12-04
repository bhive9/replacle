import { Box, Typography } from "@mui/material";
import { TileRow } from "@/components/game/LetterTile";
import { changedLetterIndex } from "@/lib/letter-diff";
import { mono, tokens } from "@/theme";

interface LadderPathProps {
  words: string[];
  maxHeight?: number;
  /** Tile size for the recap; the result screens use the bigger tiles. */
  size?: "xs" | "sm" | "md";
}

/** Read-only final ladder used on result screens. */
export default function LadderPath({ words, maxHeight = 280, size = "xs" }: LadderPathProps) {
  if (words.length === 0) return null;

  return (
    <Box
      component="ol"
      aria-label={copy.ladderAria}
      sx={{
        listStyle: "none",
        p: 0,
        m: 0,
        display: "flex",
        flexDirection: "column",
        gap: 0.5,
        maxHeight,
        overflowY: "auto",
        pr: 0.5,
      }}
    >
      {words.map((word, i) => {
        const previous = words[i - 1];
        const changed = previous ? changedLetterIndex(previous, word) : -1;
        return (
          <Box
            component="li"
            key={`${word}-${i}`}
            aria-label={word.toUpperCase()}
            sx={{ display: "grid", gridTemplateColumns: "22px 1fr", alignItems: "center", gap: 1, minHeight: 34 }}
          >
            <Typography sx={{ fontFamily: mono, fontSize: 10, color: tokens.inkMuted, lineHeight: 1 }}>
              {String(i).padStart(2, "0")}
            </Typography>
            <TileRow word={word} size={size} changedIndex={changed} gap={0.25} />
          </Box>
        );
      })}
    </Box>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  ladderAria: "Completed ladder",
} as const;