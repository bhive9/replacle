"use client";

import Link from "next/link";
import { Box, Button } from "@mui/material";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import Wordmark from "@/components/brand/Wordmark";
import { tokens } from "@/theme";

interface GameHeaderProps {
  onNewGame: () => void;
  newGameDisabled?: boolean;
  /** Small context line under the product name, e.g. "Letter Hop". */
  modeLabel?: string;
  /** Show the Home action (on by default). */
  showHome?: boolean;
  /** Show the New game action here (on by default; games may place it elsewhere). */
  showNewGame?: boolean;
}

export default function GameHeader({
  onNewGame,
  newGameDisabled,
  modeLabel,
  showHome = true,
  showNewGame = true,
}: GameHeaderProps) {
  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        py: { xs: 1.5, sm: 2 },
        flexShrink: 0,
      }}
    >
      <Wordmark asHeading modeLabel={modeLabel} />
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        {showHome ? (
          <Button
            component={Link}
            href="/"
            aria-label={copy.homeAria}
            variant="text"
            startIcon={<HomeRoundedIcon sx={{ fontSize: "18px !important" }} />}
            sx={{
              minHeight: 44,
              px: { xs: 1.25, sm: 1.5 },
              color: tokens.inkSecondary,
              fontSize: 13,
              border: "1px solid " + tokens.hairline,
              "& .MuiButton-startIcon": { ml: 0, mr: 0 },
              "@media (min-width:480px)": {
                border: "none",
                "& .MuiButton-startIcon": { mr: "8px" },
              },
            }}
          >
            <Box
              component="span"
              sx={{ display: "none", "@media (min-width:480px)": { display: "inline" } }}
            >
              {copy.home}
            </Box>
          </Button>
        ) : null}
        {showNewGame ? (
          <Button
            onClick={onNewGame}
            disabled={newGameDisabled}
            aria-label={copy.newGameAria}
            variant="outlined"
            startIcon={<RefreshRoundedIcon sx={{ fontSize: "18px !important" }} />}
            sx={{
              minHeight: 44,
              px: { xs: 1.25, sm: 1.75 },
              fontSize: 13,
              "& .MuiButton-startIcon": { ml: 0, mr: 0 },
              "@media (min-width:480px)": {
                "& .MuiButton-startIcon": { mr: "8px" },
              },
            }}
          >
            <Box
              component="span"
              sx={{ display: "none", "@media (min-width:480px)": { display: "inline" } }}
            >
              {copy.newGame}
            </Box>
          </Button>
        ) : null}
      </Box>
    </Box>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  home: "Home",
  homeAria: "Home",
  newGame: "New game",
  newGameAria: "New game",
} as const;