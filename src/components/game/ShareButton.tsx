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
  label = copy.shareLabel,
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
        await navigator.share({ title: copy.shareSheetTitle, text });
        return;
      }
      await navigator.clipboard.writeText(text);
      flash(copy.resultCopiedToast);
    } catch {
      // A dismissed share sheet is the player's choice, not an error.
      if (typeof navigator.share !== "function") {
        flash(copy.resultCopyFailedToast);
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

// Display copy for this component: every rendered or announced string.
const copy = {
  shareLabel: "Share result",
  shareSheetTitle: "Replacle",
  resultCopiedToast: "Result copied",
  resultCopyFailedToast: "Could not copy the result",
} as const;