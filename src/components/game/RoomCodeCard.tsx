"use client";

import { useState } from "react";
import { Box, Button, Paper, Typography } from "@mui/material";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import Toast from "@/components/ui/Toast";
import { mono, tokens } from "@/theme";

interface RoomCodeCardProps {
  roomId: string;
  /** Which seat the invite should offer the guest. */
  invitePlayer?: 1 | 2;
}

/** The room code, the invite link, and one honest copy action. */
export default function RoomCodeCard({ roomId, invitePlayer = 2 }: RoomCodeCardProps) {
  const [toast, setToast] = useState<string | null>(null);

  const copyLink = async () => {
    try {
      const url = `${window.location.origin}/game/remote/join/${roomId}?player=${invitePlayer}`;
      await navigator.clipboard.writeText(url);
      setToast(copy.linkCopiedToast);
    } catch {
      setToast(copy.copyFailedToast);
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
        {copy.heading}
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
          startIcon={<ContentCopyRoundedIcon sx={{ fontSize: "16px !important" }} />}
          sx={{ minHeight: 44, fontSize: 12, flexShrink: 0, borderColor: tokens.hairlineStrong, color: tokens.inkSecondary }}
        >
          {copy.copyLinkLabel}
        </Button>
      </Box>
      <Typography sx={{ mt: 1, fontSize: 11.5, lineHeight: 1.5, color: tokens.inkMuted }}>
        {copy.helperText}
      </Typography>

      <Toast message={toast} onClear={() => setToast(null)} />
    </Paper>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  heading: "Room code",
  copyLinkLabel: "Copy link",
  helperText: "Send the link, or read the code aloud",
  linkCopiedToast: "Link copied",
  copyFailedToast: "Could not copy the link. Share the room code instead.",
} as const;