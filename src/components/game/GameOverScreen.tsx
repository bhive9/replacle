"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Box, Button, Typography } from "@mui/material";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import GamePageContainer from "@/components/game/GamePageContainer";
import LadderPath from "@/components/game/LadderPath";
import Wordmark from "@/components/brand/Wordmark";
import ShareButton from "@/components/game/ShareButton";
import { buildVersusShareText } from "@/lib/share-result";
import { display, mono, tokens } from "@/theme";

interface GameOverScreenProps {
  winnerName: string;
  loserName: string;
  /** How the game ended; falls back to the no-moves copy when unknown. */
  reason: "timeout" | "no_moves" | null;
  totalWords: number;
  onPlayAgain: () => void;
  playAgainDisabled?: boolean;
  /** Optional final ladder to make the result feel like a finished game. */
  history?: string[];
}

export default function GameOverScreen({
  winnerName,
  loserName,
  reason,
  totalWords,
  onPlayAgain,
  playAgainDisabled,
  history,
}: GameOverScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const reasonCopy = copy.endReason(reason, loserName);

  return (
    <GamePageContainer>
      <Box sx={{ display: "flex", alignItems: "center", py: 2, flexShrink: 0 }}>
        <Wordmark />
      </Box>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: "grid",
          placeItems: "center",
          py: { xs: 3, sm: 5 },
          overflowY: "auto",
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 640 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box aria-hidden="true" sx={{ width: 18, height: 2, backgroundColor: tokens.primary }} />
            <Typography sx={{ fontFamily: mono, fontSize: 11, letterSpacing: "0.04em", color: tokens.inkSecondary }}>
              {copy.gameOverBadge}
            </Typography>
          </Box>

          <Typography
            component="h1"
            tabIndex={-1}
            ref={headingRef}
            sx={{
              mt: 2,
              fontFamily: display,
              fontSize: { xs: "2.75rem", sm: "3.75rem" },
              fontWeight: 500,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              color: tokens.ink,
              outline: "none",
              "&:focus-visible": { outline: "none" },
            }}
          >
            {copy.winnerLine(winnerName)}
          </Typography>

          <Typography sx={{ mt: 1.5, fontSize: 16, color: tokens.inkSecondary }}>{reasonCopy}</Typography>
          <Typography sx={{ mt: 0.5, fontFamily: mono, fontSize: 11, color: tokens.inkMuted }}>
            {copy.totalWords(totalWords)}
          </Typography>

          {history && history.length > 0 ? (
            <Box sx={{ mt: 3.5, pt: 2.5, borderTop: "1px solid " + tokens.hairline }}>
              <Typography sx={{ fontFamily: mono, fontSize: 10, letterSpacing: "0.04em", color: tokens.inkMuted, mb: 1.5 }}>
                {copy.finalLadder}
              </Typography>
              <LadderPath words={history} maxHeight={300} size="md" />
            </Box>
          ) : null}

          <Box sx={{ display: "flex", gap: 1.5, mt: 4, flexWrap: "wrap" }}>
            <Button
              variant="contained"
              size="large"
              onClick={onPlayAgain}
              disabled={playAgainDisabled}
              startIcon={<RefreshRoundedIcon sx={{ fontSize: "18px !important" }} />}
            >
              {copy.playAgain}
            </Button>
            {history && history.length > 1 ? (
              <ShareButton
                getText={() =>
                  buildVersusShareText({ history, winnerName, loserName })
                }
              />
            ) : null}
            <Button component={Link} href="/" variant="outlined" size="large">
              {copy.home}
            </Button>
          </Box>
        </Box>
      </Box>
    </GamePageContainer>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  gameOverBadge: "Game over",
  winnerLine: (winnerName: string) => `${winnerName} wins`,
  endReason: (reason: "timeout" | "no_moves" | null, loserName: string) =>
    reason === "timeout" ? `${loserName} ran out of time` : `No valid moves left for ${loserName}`,
  totalWords: (totalWords: number) => `Total words played: ${totalWords}`,
  finalLadder: "Final ladder",
  playAgain: "Play again",
  home: "Home",
} as const;