"use client";

import { ThemeProvider, CssBaseline, useMediaQuery } from "@mui/material";
import { useMemo } from "react";
import { makeTheme } from "@/theme";

/**
 * Follows the system preference: the light paper canvas by default, the
 * charcoal canvas when the system asks for dark.
 */
export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)", { noSsr: false });
  const theme = useMemo(() => makeTheme(prefersDark ? "dark" : "light"), [prefersDark]);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
