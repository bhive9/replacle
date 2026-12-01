"use client";

import { ThemeProvider, CssBaseline } from "@mui/material";
import { makeTheme } from "@/theme";

/** The app is light-only: one paper canvas for every viewer and device. */
export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  const theme = makeTheme();
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
