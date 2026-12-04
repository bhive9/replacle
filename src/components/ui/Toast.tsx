"use client";

import { useEffect, useRef } from "react";
import { IconButton, Snackbar } from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { tokens } from "@/theme";

/** One-off transient notice, styled like the move-error toast. */
export default function Toast({
  message,
  onClear,
}: {
  message: string | null;
  onClear: () => void;
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!message) return;
    timer.current = setTimeout(onClear, 2500);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [message, onClear]);

  return (
    <Snackbar
      open={Boolean(message)}
      autoHideDuration={2500}
      onClose={(_, reason) => {
        if (reason !== "clickaway") onClear();
      }}
      message={message ?? ""}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
      sx={{
        "& .MuiSnackbarContent-root": {
          backgroundColor: tokens.tile,
          color: tokens.ink,
          border: "1px solid " + tokens.hairline,
          boxShadow: "none",
        },
      }}
      action={
        <IconButton
          aria-label={copy.closeAria}
          color="inherit"
          size="small"
          onClick={onClear}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      }
    />
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  closeAria: "close",
} as const;