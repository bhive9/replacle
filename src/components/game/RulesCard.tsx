import type { ReactNode } from "react";
import { Box, Paper, Typography } from "@mui/material";
import { display, mono, tokens } from "@/theme";

interface RulesCardProps {
  title?: string;
  rules: readonly string[];
  note?: string;
  /** Optional action line under the rules, e.g. a hint button. */
  action?: ReactNode;
}

/** Compact rules reminder for the game rail. Numbered, not decorated. */
export default function RulesCard({ title = copy.houseRulesTitle, rules, note, action }: RulesCardProps) {
  return (
    <Paper
      component="section"
      aria-labelledby="rules-heading"
      sx={{
        p: 2.5,
        borderRadius: "12px",
        border: "1px solid " + tokens.hairline,
        backgroundColor: "transparent",
        flexShrink: 0,
      }}
    >
      <Typography
        id="rules-heading"
        component="h2"
        sx={{ fontFamily: display, fontSize: 18, fontWeight: 600, letterSpacing: "-0.01em" }}
      >
        {title}
      </Typography>
      <Box component="ol" sx={{ listStyle: "none", p: 0, m: 0, mt: 1.5, display: "grid", gap: 1 }}>
        {rules.map((rule, i) => (
          <Box component="li" key={rule} sx={{ display: "grid", gridTemplateColumns: "18px 1fr", gap: 1 }}>
            <Typography sx={{ fontFamily: mono, fontSize: 10, color: tokens.accentInk, lineHeight: "18px" }}>
              {String(i + 1).padStart(2, "0")}
            </Typography>
            <Typography sx={{ fontSize: 12.5, lineHeight: 1.55, color: tokens.inkSecondary }}>
              {rule}
            </Typography>
          </Box>
        ))}
      </Box>
      {note ? (
        <Typography sx={{ mt: 1.5, pt: 1.5, borderTop: "1px solid " + tokens.hairline, fontSize: 11.5, lineHeight: 1.5, color: tokens.inkMuted }}>
          {note}
        </Typography>
      ) : null}
      {action ? (
        <Box sx={{ mt: 1.5, pt: 1.5, borderTop: "1px solid " + tokens.hairline, display: "flex", justifyContent: "flex-start" }}>
          {action}
        </Box>
      ) : null}
    </Paper>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  houseRulesTitle: "House rules",
} as const;