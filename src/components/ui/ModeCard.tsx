"use client";

import Link from "next/link";
import { Box, Typography } from "@mui/material";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { sans, tokens } from "@/theme";

interface ModeCardProps {
  title: string;
  description: string;
  href: string;
}

/**
 * One plain row in the mode list. Every row is identical: name, one factual
 * line, a chevron. The whole row is the link.
 */
export default function ModeCard({ title, description, href }: ModeCardProps) {
  return (
    <Box
      component={Link}
      href={href}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        minHeight: 64,
        px: 1.5,
        py: 1.5,
        borderRadius: "8px",
        textDecoration: "none",
        color: tokens.ink,
        "&:hover": { backgroundColor: tokens.raised },
        "&:focus-visible": { outline: "2px solid " + tokens.primary, outlineOffset: 2 },
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.25, minWidth: 0 }}>
        <Typography
          component="span"
          sx={{ fontFamily: sans, fontSize: 18, fontWeight: 600, lineHeight: 1.2, color: "inherit" }}
        >
          {title}
        </Typography>
        <Typography
          component="span"
          sx={{
            fontSize: 13,
            lineHeight: 1.45,
            fontWeight: 400,
            color: tokens.inkSecondary,
          }}
        >
          {description}
        </Typography>
      </Box>
      <ChevronRightRoundedIcon sx={{ fontSize: 20, color: tokens.inkMuted, flexShrink: 0 }} />
    </Box>
  );
}
