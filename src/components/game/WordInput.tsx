"use client";

import { useEffect, useRef } from "react";
import { Box, Button, IconButton, OutlinedInput, Snackbar, Typography } from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { mono, tokens } from "@/theme";

// Every rung is exactly four letters (see src/lib/game-logic.ts).
const WORD_LENGTH = 4;

interface WordInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  /** True while the player cannot act (not their turn, busy, etc.). */
  disabled?: boolean;
  error?: string | null;
  onClearError?: () => void;
  /** Replaces the default "Four letters..." line, e.g. with a turn note. */
  helperText?: string;
}

/** The move composer. The input reads as a final empty rung, not a form field. */
export default function WordInput({
  value,
  onChange,
  onSubmit,
  disabled = false,
  error,
  onClearError,
  helperText = copy.defaultHelperText,
}: WordInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus on pointer devices where a keyboard is already present. On phones,
  // autofocus would throw up the keyboard and cover the board before the
  // player has even read the puzzle.
  useEffect(() => {
    if (window.matchMedia?.("(pointer: fine)").matches) {
      inputRef.current?.focus();
    }
  }, []);

  const submit = () => {
    if (!disabled && value.trim()) onSubmit();
  };

  const setValue = (next: string) => {
    onChange(next.slice(0, WORD_LENGTH).toUpperCase());
    if (error) onClearError?.();
  };

  return (
    <Box sx={{ flexShrink: 0 }}>
      {/* Move errors are transient toasts, not inline boxes that shift the layout. */}
      <Snackbar
        open={Boolean(error)}
        autoHideDuration={2500}
        onClose={(_, reason) => {
          if (reason !== "clickaway") onClearError?.();
        }}
        message={error ?? ""}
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
            onClick={() => onClearError?.()}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        }
      />

      <Box sx={{ display: "flex", gap: 1, alignItems: "stretch" }}>
        <OutlinedInput
          fullWidth
          placeholder={copy.inputPlaceholder}
          aria-label={copy.inputAria}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
          inputRef={inputRef}
          disabled={disabled}
          inputProps={{
            maxLength: WORD_LENGTH,
            autoComplete: "off",
            autoCapitalize: "characters",
            spellCheck: false,
            style: { textAlign: "center" },
          }}
          sx={{
            height: 52,
            borderRadius: "10px",
            backgroundColor: disabled ? tokens.raised : tokens.tile,
            fontFamily: mono,
            fontSize: { xs: 20, sm: 22 },
            fontWeight: 600,
            letterSpacing: "0.22em",
            // Focus matches the submit button: the primary navy from the theme.
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: tokens.primary,
              borderWidth: 2,
            },
            "& input": { paddingLeft: "0.22em" },
            "& input::placeholder": {
              fontFamily: "var(--font-sans)",
              fontSize: 14,
              fontWeight: 400,
              letterSpacing: 0,
              color: tokens.inkMuted,
            },
          }}
        />
        <Button
          onClick={submit}
          disabled={disabled || !value.trim()}
          aria-label={copy.submitAria}
          variant="contained"
          sx={{
            height: 52,
            minWidth: { xs: 52, sm: 108 },
            px: { xs: 0, sm: 2 },
            gap: 1,
            flexShrink: 0,
            backgroundColor: tokens.primary,
            "&:hover:not(:disabled)": {
              backgroundColor: tokens.primaryDeep,
            },
          }}
        >
          <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
            {copy.submitLabel}
          </Box>
          <ArrowForwardRoundedIcon sx={{ fontSize: 18 }} />
        </Button>
      </Box>

      {helperText ? (
        <Typography sx={{ fontSize: 11, color: tokens.inkMuted, mt: 1 }}>{helperText}</Typography>
      ) : null}
    </Box>
  );
}

// Display copy for this component: every rendered or announced string.
const copy = {
  defaultHelperText: "Four letters. Exactly one letter changed.",
  closeAria: "close",
  inputPlaceholder: "Next word",
  inputAria: "Your word",
  submitAria: "Submit word",
  submitLabel: "Play",
} as const;