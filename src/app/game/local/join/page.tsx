"use client";

import React, { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, Paper, TextField, Typography } from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import PageShell from "@/components/ui/PageShell";
import { TileRow } from "@/components/game/LetterTile";
import { changedLetterIndex } from "@/lib/letter-diff";
import { display, mono, tokens } from "@/theme";

const EXAMPLE = ["cold", "cord", "card", "ward", "warm"];

export default function LocalGameJoin() {
  return (
    <Suspense fallback={<div>{copy.suspenseFallback}</div>}>
      <LocalGameJoinInner />
    </Suspense>
  );
}

function LocalGameJoinInner() {
  const router = useRouter();
  const [player1Name, setPlayer1Name] = useState("");
  const [player2Name, setPlayer2Name] = useState("");
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState("");

  const canStart = Boolean(player1Name.trim() && player2Name.trim()) && !isStarting;

  const handleStart = async () => {
    if (!canStart) return;
    setIsStarting(true);
    setError("");

    try {
      const res = await fetch("/api/local/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          player1Name: player1Name.trim(),
          player2Name: player2Name.trim(),
        }),
      });

      if (res.ok) {
        const { gameId } = await res.json();
        console.debug(`Game ${gameId} created`);
        router.push(`/game/local/${gameId}`);
      } else {
        console.error("Failed to start game");
        setError(copy.startFailedError);
      }
    } catch (err) {
      console.error("Error starting game", err);
      setError(copy.serverUnreachableError);
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <PageShell maxWidth={1000} modeLabel={copy.modeLabel}>
      <Box
        component="main"
        sx={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.05fr) minmax(0, 0.9fr)" },
          gap: { xs: 3.5, md: 5 },
          alignItems: "center",
          py: { xs: 4, md: 5 },
        }}
      >
        <Box>
          <Typography
            component="h1"
            sx={{
              fontFamily: display,
              fontSize: { xs: "2.75rem", sm: "3.4rem" },
              fontWeight: 500,
              lineHeight: 1.02,
              letterSpacing: "-0.035em",
              color: tokens.ink,
            }}
          >
            {copy.heading}
          </Typography>
          <Typography sx={{ mt: 1.5, maxWidth: "48ch", fontSize: 15.5, lineHeight: 1.6, color: tokens.inkSecondary }}>
            {copy.intro}
          </Typography>

          <Paper
            component="section"
            aria-labelledby="seats-heading"
            sx={{
              mt: 3,
              p: { xs: 2.5, sm: 3 },
              borderRadius: "12px",
              border: "1px solid " + tokens.hairline,
              backgroundColor: tokens.surface,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 2 }}>
              <Typography
                id="seats-heading"
                component="h2"
                sx={{ fontFamily: display, fontSize: 22, fontWeight: 600, letterSpacing: "-0.01em" }}
              >
                {copy.seatsHeading}
              </Typography>
              <Typography sx={{ fontFamily: mono, fontSize: 10, color: tokens.inkMuted }}>{copy.seatsCount}</Typography>
            </Box>

            {error ? (
              <Alert severity="error" sx={{ mt: 2, fontSize: 13 }}>
                {error}
              </Alert>
            ) : null}

            <Box sx={{ display: "grid", gap: 2.25, mt: 2.25 }}>
              <Box>
                <TextField
                  id="player1-name"
                  label={copy.player1NameLabel}
                  value={player1Name}
                  onChange={(e) => {
                    setPlayer1Name(e.target.value);
                    if (error) setError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && canStart) void handleStart();
                  }}
                  fullWidth
                  autoComplete="off"
                  helperText={copy.player1HelperText}
                  slotProps={{ htmlInput: { maxLength: 20 } }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      height: 54,
                      borderRadius: "10px",
                      backgroundColor: tokens.tile,
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#263D5A", borderWidth: 2 },
                    },
                  }}
                />
              </Box>
              <Box>
                <TextField
                  id="player2-name"
                  label={copy.player2NameLabel}
                  value={player2Name}
                  onChange={(e) => {
                    setPlayer2Name(e.target.value);
                    if (error) setError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && canStart) void handleStart();
                  }}
                  fullWidth
                  autoComplete="off"
                  helperText={copy.player2HelperText}
                  slotProps={{ htmlInput: { maxLength: 20 } }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      height: 54,
                      borderRadius: "10px",
                      backgroundColor: tokens.tile,
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#29265A", borderWidth: 2 },
                    },
                  }}
                />
              </Box>
            </Box>

            <Button
              onClick={() => void handleStart()}
              disabled={!canStart}
              variant="contained"
              size="large"
              fullWidth
              endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: "18px !important" }} />}
              sx={{ mt: 2.5, height: 52 }}
            >
              {isStarting ? copy.startingLabel : copy.startLabel}
            </Button>
          </Paper>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Paper
            component="aside"
            aria-labelledby="example-heading"
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: "12px",
              border: "1px dashed " + tokens.hairlineStrong,
              backgroundColor: "transparent",
            }}
          >
            <Typography id="example-heading" sx={{ fontFamily: mono, fontSize: 10, letterSpacing: "0.04em", color: tokens.inkMuted }}>
              {copy.exampleHeading}
            </Typography>
            <Box sx={{ mt: 1.75, display: "flex", flexDirection: "column", gap: 1 }}>
              {EXAMPLE.map((word, i) => (
                <Box key={word} sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                  <Typography sx={{ fontFamily: mono, fontSize: 10, color: tokens.inkMuted, width: 14 }}>{i}</Typography>
                  <TileRow
                    word={word}
                    size="sm"
                    changedIndex={i > 0 ? changedLetterIndex(EXAMPLE[i - 1], word) : -1}
                    gap={0.25}
                  />
                  <Box aria-hidden="true" sx={{ flex: 1, borderBottom: "1px dashed " + tokens.hairline }} />
                  <Typography sx={{ fontFamily: mono, fontSize: 10, color: tokens.inkMuted }}>
                    {copy.exampleRungLabel(i)}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>

          <Paper
            component="aside"
            aria-labelledby="pace-heading"
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: "12px",
              border: "1px solid " + tokens.hairline,
              backgroundColor: tokens.surface,
            }}
          >
            <Typography
              id="pace-heading"
              component="h2"
              sx={{ fontFamily: display, fontSize: 20, fontWeight: 600, letterSpacing: "-0.01em" }}
            >
              {copy.instructionsHeading}
            </Typography>
            <Box sx={{ mt: 1.5, display: "grid", gap: 1.25 }}>
              {copy.instructions.map((rule, i) => (
                <Box key={rule} sx={{ display: "flex", gap: 1.5, alignItems: "baseline" }}>
                  <Typography sx={{ fontFamily: mono, fontSize: 10, color: tokens.accentInk, minWidth: 18 }}>
                    {String(i + 1).padStart(2, "0")}
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, lineHeight: 1.55, color: tokens.inkSecondary }}>{rule}</Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Box>
      </Box>
    </PageShell>
  );
}

// Display copy for this page: every rendered or announced string.
const copy = {
  suspenseFallback: "Loading...",
  modeLabel: "Pass and play",
  heading: "Versus mode",
  intro: "Pass the device after each move.",
  seatsHeading: "Set the seats",
  seatsCount: "2 players",
  player1NameLabel: "Player 1 name",
  player1HelperText: "Moves first",
  player2NameLabel: "Player 2 name",
  player2HelperText: "Takes the second turn",
  startLabel: "Start game",
  startingLabel: "Starting\u2026",
  startFailedError: "Could not start the game. Try again.",
  serverUnreachableError: "Could not reach the server. Try again.",
  exampleHeading: "A ladder looks like this",
  exampleRungLabel: (index: number) => (index === 0 ? "Start" : `Move ${index}`),
  instructionsHeading: "Instructions",
  instructions: ["30 seconds per turn", "One letter changes per move", "Four-letter words only"],
} as const;