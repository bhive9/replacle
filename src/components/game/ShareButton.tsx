"use client";

import { useRef, useState } from "react";
import { Button } from "@mui/material";
import IosShareRoundedIcon from "@mui/icons-material/IosShareRounded";
import Toast from "@/components/ui/Toast";

/**
 * Shares a result via the platform share sheet when one exists (phones),
 * and falls back to copying the text to the clipboard everywhere else.
 * Confirmation comes through the shared toast, not the button label.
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
  const [toast, setToast] = useState<string | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flash = (text: string) => {
    setToast(text);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setToast(null), 2500);
  };

  const onShare = async () => {
    const text = getText();
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: "Replacle", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      flash("Result copied");
    } catch {
      // A dismissed share sheet is the player's choice, not an error.
      if (typeof navigator.share !== "function") {
        flash("Could not copy the result");
      }
    }
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={onShare}
        startIcon={<IosShareRoundedIcon sx={{ fontSize: "18px !important" }} />}
      >
        {label}
      </Button>
      <Toast message={toast} onClear={() => setToast(null)} />
    </>
  );
}