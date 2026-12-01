import { Box } from "@mui/material";
import type { ReactNode } from "react";
import Wordmark from "@/components/brand/Wordmark";

interface PageShellProps {
  children: ReactNode;
  headerRight?: ReactNode;
  maxWidth?: number;
  /** Hide the wordmark on immersive screens that draw their own header. */
  bare?: boolean;
}

/** Paper page frame with the same margins on every non-game screen. */
export default function PageShell({
  children,
  headerRight,
  maxWidth = 1120,
  bare = false,
}: PageShellProps) {
  return (
    <Box
      component="div"
      sx={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "background.default",
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth,
          mx: "auto",
          px: { xs: 2, sm: 3, lg: 4 },
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        {bare ? null : (
          <Box
            component="header"
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              py: { xs: 2, sm: 2.5 },
              flexShrink: 0,
            }}
          >
            <Wordmark />
            {headerRight ?? null}
          </Box>
        )}
        {children}
      </Box>
    </Box>
  );
}