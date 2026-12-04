"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Box, Button, Typography } from "@mui/material";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import PageShell from "@/components/ui/PageShell";
import LadderPath from "@/components/game/LadderPath";
import ShareButton from "@/components/game/ShareButton";
import { buildSoloShareText } from "@/lib/share-result";
import { display, mono, tokens } from "@/theme";

interface SoloWinScreenProps {
  /** Ladder steps the player actually used (excluding the start word). */
  moves: number;
  /** Shortest possible ladder for this puzzle. */
  par: number;
  target: string;
  /** Hints spent on this run; omitted or zero means a clean solve. */
  hintsUsed?: number;
  onPlayAgain: () => void;
  /** Optional solved ladder, so the result shows the run. */
  history?: string[];
  /** Label for the primary action when "New puzzle" is not the move (daily replay). */
  againLabel?: string;
  /** Overrides the default solo share text (the daily screen passes its own). */
  shareText?: () => string;
}

export default function SoloWinScreen({
  moves,
  par,
  target,
  hintsUsed,
  onPlayAgain,
  history,
  againLabel = copy.newPuzzleLabel,
  shareText,
}: SoloWinScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <PageShell>
      <Box
        component="main"
        sx={{
          flex: 1,
          display: "grid",
          placeItems: "center",
          py: { xs: 4, sm: 7 },
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 980 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: history?.length ? "minmax(0, 1fr) 280px" : "minmax(0, 1fr)" },
              gap: { xs: 4, md: 6 },
              alignItems: "start",
            }}
          >
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  aria-hidden="true"
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    backgroundColor: tokens.successSoft,
                    color: tokens.success,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <CheckRoundedIcon sx={{ fontSize: 14 }} />
                </Box>
                <Typography sx={{ fontFamily: mono, fontSize: 11, letterSpacing: "0.04em", color: tokens.inkSecondary }}>
                  {copy.completeBadge}
                </Typography>
              </Box>

              <Typography
                component="h1"
                tabIndex={-1}
                ref={headingRef}
                sx={{
                  mt: 2,
                  fontFamily: display,
                  fontSize: { xs: "2.5rem", sm: "3.5rem" },
                  fontWeight: 500,
                  lineHeight: 1.04,
                  letterSpacing: "-0.03em",
                  color: tokens.ink,
                  outline: "none",
                  "&:focus-visible": { outline: "none" },
                }}
              >
                {copy.madeItTo(target)}
              </Typography>

              <Typography sx={{ mt: 1.5, fontSize: 16, color: tokens.inkSecondary }}>
                {copy.solvedIn(moves, hintsUsed, par)}
              </Typography>
              {moves === par && !hintsUsed ? (
                <Typography sx={{ mt: 0.75, fontSize: 14, fontWeight: 600, color: tokens.success }}>
                  {copy.perfectLadder}
                </Typography>
              ) : null}
              {moves === par && hintsUsed ? (
                <Typography sx={{ mt: 0.75, fontSize: 13, color: tokens.inkMuted }}>
                  {copy.parWithHelp}
                </Typography>
              ) : null}
              {moves > par ? (
                <Typography sx={{ mt: 0.5, fontSize: 13, color: tokens.inkMuted }}>
                  {copy.shorterLadderExists(par)}
                </Typography>
              ) : null}

              <Box sx={{ display: "flex", gap: 1.5, mt: 3.5, flexWrap: "wrap" }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={onPlayAgain}
                  startIcon={<RefreshRoundedIcon sx={{ fontSize: "18px !important" }} />}
                >
                  {againLabel}
                </Button>
                {history && history.length > 1 ? (
                  <ShareButton
                    getText={() =>
                      shareText
                        ? shareText()
                        : buildSoloShareText({ history, par, hintsUsed })
                    }
                  />
                ) : null}
                <Button component={Link} href="/" variant="outlined" size="large">
                  {copy.home}
                </Button>
              </Box>
            </Box>

            {history && history.length > 0 ? (
              <Box
                sx={{
                  borderTop: { xs: "1px solid " + tokens.hairline, md: "none" },
                  borderLeft: { md: "1px solid " + tokens.hairline },
                  pt: { xs: 3, md: 0 },
                  pl: { md: 4 },
                }}
              >
                <Typography sx={{ fontFamily: mono, fontSize: 10, letterSpacing: "0.04em", color: tokens.inkMuted, mb: 1.5 }}>
                  {copy.yourLadder}
                </Typography>
                <LadderPath words={history} maxHeight={420} size="md" />
              </Box>
            ) : null}
          </Box>
        </Box>
      </Box>
    </PageShell>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  newPuzzleLabel: "New puzzle",
  completeBadge: "Ladder complete",
  madeItTo: (target: string) => `You made it to ${target.toUpperCase()}`,
  solvedIn: (moves: number, hintsUsed: number | undefined, par: number) =>
    `Solved in ${moves} ${moves === 1 ? "move" : "moves"}${
      hintsUsed ? ` with ${hintsUsed} ${hintsUsed === 1 ? "hint" : "hints"}` : ""
    } par was ${par}.`,
  perfectLadder: "Perfect ladder",
  parWithHelp: "Par, with help",
  shorterLadderExists: (par: number) => `A shorter ladder exists ${par} moves`,
  home: "Home",
  yourLadder: "Your ladder",
} as const;