"use client";

import NextLink from "next/link";
import { Box, Typography } from "@mui/material";
import { sans, tokens } from "@/theme";
import LogoMark from "@/components/brand/LogoMark";

interface WordmarkProps {
  /** Render the product name as the page h1 (game screens). */
  asHeading?: boolean;
  /** Optional context line under the wordmark. */
  modeLabel?: string;
}

/**
 * The mark plus an optional context line. The product name lives in the
 * accessible label so screens still have a proper h1 without showing it.
 */
export default function Wordmark({ asHeading = false, modeLabel }: WordmarkProps) {
  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1.25 }}>
      <Box
        component={asHeading && !modeLabel ? "h1" : "span"}
        sx={{ display: "inline-flex", m: 0 }}
      >
        <Box
          component={NextLink}
          href="/"
          aria-label={copy.homeAria}
          title={copy.homeAria}
          sx={{
            display: "inline-flex",
            borderRadius: "8px",
            textDecoration: "none",
            "&:focus-visible": { outline: "2px solid " + tokens.primary, outlineOffset: 2 },
          }}
        >
          <LogoMark size={28} />
        </Box>
      </Box>
      {modeLabel ? (
        <Typography
          component={asHeading ? "h1" : "span"}
          sx={{
            fontFamily: sans,
            fontWeight: 700,
            fontSize: 17,
            lineHeight: 1.1,
            letterSpacing: "-0.01em",
            color: tokens.ink,
            m: 0,
          }}
        >
          {modeLabel}
        </Typography>
      ) : null}
    </Box>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  homeAria: "Replacle — home",
} as const;