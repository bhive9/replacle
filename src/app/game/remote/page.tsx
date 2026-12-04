"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, Paper, TextField, Typography } from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import PageShell from "@/components/ui/PageShell";
import { display, mono, tokens } from "@/theme";



export default function RemoteHub() {
  const router = useRouter();
  const steps: [string, string, string][] = copy.steps.map(
    (step, index) => [copy.stepNumber(index), step.title, step.body]
  );
  const [roomId, setRoomId] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  const handleCreate = () => {
    setCreating(true);
    setError("");
    fetch("/api/remote/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to create game");
        return res.json();
      })
      .then(({ gameId }) => {
        router.push(`/game/remote/join/${gameId}?player=1`);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to create game");
      })
      .finally(() => setCreating(false));
  };

  const handleJoin = () => {
    const id = roomId.trim().toLowerCase();
    if (!/^[a-z0-9]{4,8}$/.test(id)) {
      setError(copy.roomCodeError);
      return;
    }
    setError("");
    router.push(`/game/remote/join/${id}?player=2`);
  };

  return (
    <PageShell modeLabel={copy.modeLabel}>
      <Box
        component="main"
        sx={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) minmax(0, 0.92fr)" },
          gap: { xs: 4, md: 6 },
          alignItems: "center",
          py: { xs: 4, md: 6 },
        }}
      >
        <Box>
          <Typography
            component="h1"
            sx={{
              fontFamily: display,
              fontSize: { xs: "2.75rem", sm: "3.5rem", md: "4rem" },
              fontWeight: 500,
              lineHeight: 1.02,
              letterSpacing: "-0.035em",
              color: tokens.ink,
            }}
          >
            {copy.headlineLine1}{" "}
            <br />
            {copy.headlineLine2}
          </Typography>
          <Typography sx={{ mt: 2, maxWidth: "44ch", fontSize: 16, lineHeight: 1.65, color: tokens.inkSecondary }}>
            {copy.intro}
          </Typography>

          <Box component="ol" sx={{ listStyle: "none", p: 0, m: 0, mt: 4, display: "grid", gap: 1.75 }}>
            {steps.map(([number, title, body]) => (
              <Box component="li" key={number} sx={{ display: "grid", gridTemplateColumns: "28px 1fr", gap: 1.25 }}>
                <Typography sx={{ fontFamily: mono, fontSize: 10, color: tokens.inkMuted, lineHeight: "20px" }}>
                  {number}
                </Typography>
                <Box>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: tokens.ink, lineHeight: 1.4 }}>
                    {title}
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, lineHeight: 1.5, color: tokens.inkSecondary, mt: 0.25 }}>
                    {body}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Paper
            component="section"
            aria-labelledby="join-room-heading"
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: "12px",
              border: "1px solid " + tokens.hairline,
              backgroundColor: tokens.surface,
            }}
          >
            <Typography
              id="join-room-heading"
              component="h2"
              sx={{ fontFamily: display, fontSize: 26, fontWeight: 600, letterSpacing: "-0.02em" }}
            >
              {copy.joinHeading}
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: 13, lineHeight: 1.55, color: tokens.inkSecondary }}>
              {copy.joinIntro}
            </Typography>

            {error ? (
              <Alert severity="error" sx={{ mt: 2, fontSize: 13 }}>
                {error}
              </Alert>
            ) : null}

            <Box
              sx={{
                mt: 2,
                display: "flex",
                gap: 1,
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "stretch", sm: "flex-start" },
              }}
            >
              <TextField
                label={copy.roomCodeLabel}
                placeholder={copy.roomCodePlaceholder}
                value={roomId}
                onChange={(e) => {
                  setRoomId(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8));
                  if (error) setError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && roomId.trim()) handleJoin();
                }}
                fullWidth
                autoComplete="off"
                slotProps={{
                  htmlInput: {
                    maxLength: 8,
                    spellCheck: false,
                    style: { fontFamily: "var(--font-mono)", letterSpacing: "0.18em", fontSize: 18, fontWeight: 600 },
                  },
                }}
                sx={{
                  "& .MuiOutlinedInput-root": { height: 54, borderRadius: "10px", backgroundColor: tokens.tile },
                }}
              />
              <Button
                onClick={handleJoin}
                disabled={!roomId.trim()}
                variant="contained"
                size="large"
                endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: "18px !important" }} />}
                sx={{
                  height: 54,
                  minWidth: { xs: "100%", sm: 112 },
                  flexShrink: 0,
                }}
              >
                {copy.joinLabel}
              </Button>
            </Box>
            <Typography sx={{ mt: 1, fontFamily: mono, fontSize: 10, color: tokens.inkMuted }}>
              {copy.roomCodeHint}
            </Typography>
          </Paper>

          <Paper
            component="section"
            aria-labelledby="create-room-heading"
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: "12px",
              border: "1px dashed " + tokens.hairlineStrong,
              backgroundColor: "transparent",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "stretch", sm: "flex-start" },
                justifyContent: "space-between",
                gap: 2,
              }}
            >
              <Box>
                <Typography
                  id="create-room-heading"
                  component="h2"
                  sx={{ fontFamily: display, fontSize: 20, fontWeight: 600, letterSpacing: "-0.01em" }}
                >
                  {copy.createHeading}
                </Typography>
                <Typography sx={{ mt: 0.5, fontSize: 12.5, lineHeight: 1.5, color: tokens.inkSecondary, maxWidth: "34ch" }}>
                  {copy.createIntro}
                </Typography>
              </Box>
              <Button
                onClick={handleCreate}
                disabled={creating}
                variant="outlined"
                sx={{
                  minHeight: 44,
                  flexShrink: 0,
                  borderColor: tokens.hairlineStrong,
                  color: tokens.ink,
                  width: { xs: "100%", sm: "auto" },
                }}
              >
                {creating ? copy.creatingLabel : copy.createLabel}
              </Button>
            </Box>
          </Paper>
        </Box>
      </Box>
    </PageShell>
  );
}

// Display copy for this page: every rendered or announced string.
const copy = {
  modeLabel: "Play remote",
  headlineLine1: "Two devices,",
  headlineLine2: "one ladder.",
  intro: "Create a room, send the code, and take turns from wherever you are. The board updates as each word lands.",
  steps: [
    { title: "Create a room", body: "We make a short code and an invite link." },
    { title: "Send the code", body: "Your opponent opens the link on their own device." },
    { title: "Take turns", body: "Thirty seconds a move. The ladder is shared live." },
  ],
  stepNumber: (index: number) => String(index + 1).padStart(2, "0"),
  joinHeading: "Join a room",
  joinIntro: "Enter the code your opponent sent you.",
  roomCodeLabel: "Room code",
  roomCodePlaceholder: "K7QP",
  joinLabel: "Join",
  roomCodeHint: "4\u20138 letters or digits. Case does not matter.",
  roomCodeError: "Room codes are 4 to 8 letters or digits.",
  createHeading: "Start a room",
  createIntro: "You will get a code to share. Player 1 moves first.",
  createLabel: "Create room",
  creatingLabel: "Creating\u2026",
} as const;