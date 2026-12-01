"use client";

import { useState } from "react";
import { Box, Button, Paper, Typography } from "@mui/material";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import { mono, tokens } from "@/theme";

interface RoomCodeCardProps {
  roomId: string;
  /** Which seat the invite should offer the guest. */
  invitePlayer?: 1 | 2;
}

/** The room code, the invite link, and one honest copy action. */
export default function RoomCodeCard({ roomId, invitePlayer = 2 }: RoomCodeCardProps) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const copyLink = async () => {
    setError("");
    try {
      const url = `${window.location.origin}/game/remote/join/${roomId}?player=${invitePlayer}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("Could not copy the link. Share the room code instead.");
    }
  };

  return (
    <Paper
      component="section"
      aria-labelledby="room-code-heading"
      sx={{
        p: 2.5,
        borderRadius: "12px",
        border: "1px solid " + tokens.hairline,
        backgroundColor: tokens.surface,
      }}
    >
      <Typography id="room-code-heading" sx={{ fontFamily: mono, fontSize: 10, letterSpacing: "0.04em", color: tokens.inkMuted }}>
        Room code
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, mt: 0.5 }}>
        <Typography
          component="p"
          sx={{
            fontFamily: mono,
            fontSize: { xs: 26, sm: 30 },
            fontWeight: 700,
            letterSpacing: "0.16em",
            lineHeight: 1,
            color: tokens.ink,
            textTransform: "uppercase",
          }}
        >
          {roomId}
        </Typography>
        <Button
          onClick={copyLink}
          variant="outlined"
          size="small"
          startIcon={copied ? <CheckRoundedIcon sx={{ fontSize: "16px !important" }} /> : <ContentCopyRoundedIcon sx={{ fontSize: "16px !important" }} />}
          sx={{ minHeight: 44, fontSize: 12, flexShrink: 0, borderColor: tokens.hairlineStrong, color: tokens.inkSecondary }}
        >
          {copied ? "Copied" : "Copy link"}
        </Button>
      </Box>
      <Typography sx={{ mt: 1, fontSize: 11.5, lineHeight: 1.5, color: error ? tokens.danger : tokens.inkMuted }}>
        {error || "Send the link, or read the code aloud"}
      </Typography>
    </Paper>
  );
}