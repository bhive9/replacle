import { createTheme, Shadows } from "@mui/material/styles";

/**
 * Replacle design tokens.
 *
 * The world is a daily puzzle page: flat letter tiles, flat letter tiles, one signal brand blue, and
 * colour reserved for the changed letter, the target word and the current
 * turn. Depth comes from surface steps and hairlines, never shadows.
 *
 * Both a light and a dark canvas exist. Every token resolves through a CSS
 * variable defined in globals.css, so the same components render on the light
 * or the charcoal ramp depending on the system preference.
 */
export const tokens = {
  // Canvas ramp
  paper: "var(--paper)",
  surface: "var(--surface)",
  raised: "var(--raised)",
  tile: "var(--tile)",
  tileBorder: "var(--tile-border)",

  // Ink ramp
  ink: "var(--ink)",
  inkSecondary: "var(--ink-secondary)",
  inkMuted: "var(--ink-muted)",
  hairline: "var(--hairline)",
  hairlineStrong: "var(--hairline-strong)",

  // Signal amber, hue 42. The fill carries dark ink; the ink tone carries
  // accent text on light surfaces; the deep tone is the hover step.
  primary: "var(--primary)",
  primaryDeep: "var(--primary-deep)",
  accent: "var(--accent)",
  accentDeep: "var(--accent-deep)",
  accentInk: "var(--accent-ink)",
  accentLetter: "var(--accent-letter)",
  accentSoft: "var(--accent-soft)",
  accentSky: "var(--accent-soft)",

  // Semantic colours, muted so they sit inside the palette.
  success: "var(--success)",
  successSoft: "var(--success-soft)",
  warning: "var(--accent-ink)",
  danger: "var(--danger)",
  dangerSoft: "var(--danger-soft)",
} as const;

/** Near-black used for type on accent fills. */
export const onAccent = "#111114" as const;

const customShadows = Array(25).fill("none") as Shadows;
customShadows[0] = "none";

// One family everywhere. The mono slots (tiles, room code, countdown) use the
// same news gothic, with tracking and tabular figures doing the work.
const displayFamily = "var(--font-display), 'Helvetica Neue', Arial, sans-serif";
const sansFamily = "var(--font-sans), system-ui, -apple-system, 'Segoe UI', sans-serif";
const monoFamily = sansFamily;

export const display = displayFamily;
export const sans = sansFamily;
export const mono = monoFamily;

// MUI needs concrete hex values in the palette (it derives hover and tint
// colours from them), while the inline tokens above resolve through CSS
// variables. These values mirror the two ramps in globals.css.
const palettes = {
  dark: {
    primary: "#263D5A",
    primaryDeep: "#1E2F49",
    accent: "#F2B63C",
    accentDeep: "#C98F1F",
    success: "#6FA871",
    danger: "#D9634E",
    ink: "#F1F0EB",
    inkSecondary: "#A9A8A1",
    inkDisabled: "rgba(241, 240, 235, 0.38)",
    inkOnInkSoft: "#A9CFAA",
    paper: "#111114",
    surface: "#1A1B1F",
  },
  light: {
    primary: "#263D5A",
    primaryDeep: "#1E2F49",
    accent: "#F2B63C",
    accentDeep: "#E3A62A",
    success: "#15803D",
    danger: "#B3402E",
    ink: "#1A1A1E",
    inkSecondary: "#56565C",
    inkDisabled: "rgba(26, 26, 30, 0.38)",
    inkOnInkSoft: "#2C5C30",
    paper: "#FFFFFF",
    surface: "#F5F5F2",
  },
} as const;

export type ThemeMode = keyof typeof palettes;

export function makeTheme(mode: ThemeMode) {
  const p = palettes[mode];
  return createTheme({
  palette: {
    mode,
    primary: {
      main: p.primary,
      dark: p.primaryDeep,
      light: p.primary,
      contrastText: "#FFFFFF",
    },
    secondary: { main: p.ink, contrastText: onAccent },
    success: { main: p.success },
    warning: { main: p.accentDeep },
    error: { main: p.danger },
    background: { default: p.paper, paper: p.surface },
    text: {
      primary: p.ink,
      secondary: p.inkSecondary,
      disabled: p.inkDisabled,
    },
    divider: tokens.hairline,
  },
  typography: {
    fontFamily: sansFamily,
    h1: { fontFamily: sansFamily, fontWeight: 700, fontSize: "2.75rem", lineHeight: 1.08, letterSpacing: "-0.01em" },
    h2: { fontFamily: displayFamily, fontWeight: 700, fontSize: "2rem", lineHeight: 1.12, letterSpacing: "-0.01em" },
    h3: { fontFamily: displayFamily, fontWeight: 600, fontSize: "1.375rem", lineHeight: 1.2, letterSpacing: 0 },
    body1: { fontSize: "1rem", lineHeight: 1.6 },
    body2: { fontSize: "0.875rem", lineHeight: 1.55 },
    caption: { fontSize: "0.75rem", lineHeight: 1.4 },
    button: { fontWeight: 500, textTransform: "none", letterSpacing: 0 },
  },
  shape: { borderRadius: 8 },
  shadows: customShadows,
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: tokens.paper,
          color: tokens.ink,
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 44,
          paddingInline: 16,
          borderRadius: 8,
          fontWeight: 500,
          boxShadow: "none",
          "&:hover": { boxShadow: "none" },
          "&:focus-visible": { outline: "2px solid " + tokens.primary, outlineOffset: 2 },
          "&.MuiButton-containedPrimary": {
            backgroundColor: tokens.primary,
            color: "#FFFFFF",
            border: "1px solid transparent",
            "&:hover": { backgroundColor: tokens.primaryDeep },
            "&:active": { backgroundColor: tokens.primaryDeep },
          },
        },
        outlined: {
          borderColor: tokens.hairlineStrong,
          color: tokens.ink,
          backgroundColor: "transparent",
          "&:hover": { backgroundColor: tokens.raised, borderColor: tokens.hairlineStrong, color: tokens.ink },
        },
        text: {
          color: tokens.ink,
          "&:hover": { backgroundColor: tokens.raised },
        },
        sizeLarge: { minHeight: 48, paddingInline: 20, fontSize: "0.9375rem" },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none", boxShadow: "none" },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          width: 44,
          height: 44,
          borderRadius: 8,
          color: tokens.inkSecondary,
          "&:hover": { backgroundColor: tokens.raised, color: tokens.ink },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: "1px solid",
          alignItems: "center",
          "&.MuiAlert-standardError": {
            backgroundColor: tokens.dangerSoft,
            color: "var(--danger-text)",
            borderColor: "var(--danger-line)",
          },
          "&.MuiAlert-standardSuccess": {
            backgroundColor: tokens.successSoft,
            color: "var(--success-text)",
            borderColor: "var(--success-line)",
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 500, fontSize: "0.75rem" },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 12, border: "1px solid " + tokens.hairline, backgroundColor: tokens.surface },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: tokens.tile,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: tokens.hairlineStrong },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: tokens.inkSecondary },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: tokens.primary, borderWidth: 2 },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { color: tokens.inkSecondary } },
    },
  },
  });
}

/** The dark theme, for callers that do not switch on the system preference. */
export const replacleTheme = makeTheme("dark");

/** Quiet, consistent focus ring for links and non-MUI elements. */
export const focusRing = {
  outline: "2px solid " + tokens.primary,
  outlineOffset: 2,
} as const;
