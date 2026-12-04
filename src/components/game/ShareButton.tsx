"use client";

import { useRef, useState } from "react";
import { Button } from "@mui/material";
import IosShareRoundedIcon from "@mui/icons-material/IosShareRounded";

/**
 * Shares a result via the platform share sheet when one exists (phones),
 * and falls back to copying the text to the clipboard everywhere else.
 */
export default function ShareButton({
  getText,
  label = "Share result",
  variant = "outlined",
  size = "large",
}: {
  getText: () => string;
  label?: string;
  variant?: "outlined" | "contained" | "text";
  size?: "small" | "medium" | "large";
}) {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showCopied = () => {
    setCopied(true);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), 2000);
  };

  const onShare = async () => {
    const text = getText();
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: "Replacle", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      showCopied();
    } catch {
      // A dismissed share sheet or a blocked clipboard should not look like
      // an error to the player; the result stays on screen either way.
      if (typeof navigator.share !== "function") showCopied();
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={onShare}
      startIcon={<IosShareRoundedIcon sx={{ fontSize: "18px !important" }} />}
    >
      {copied ? "Copied!" : label}
    </Button>
  );
}