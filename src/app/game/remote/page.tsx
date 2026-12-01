"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, Paper, TextField, Typography } from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import PageShell from "@/components/ui/PageShell";
import { display, mono, tokens } from "@/theme";

const steps = [
  ["01", "Create a room", "We make a short code and an invite link."],
  ["02", "Send the code", "Your opponent opens the link on their own device."],
  ["03", "Take turns", "Thirty seconds a move. The ladder is shared live."],
];

export default function RemoteHub() {
  const router = useRouter();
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
      setError("Room codes are 4 to 8 letters or digits.");
      return;
    }
    setError("");
    router.push(`/game/remote/join/${id}?player=2`);
  };

  return (
    <PageShell
      headerRight={
        <Button component="a" href="/" variant="text" sx={{ minHeight: 44, fontSize: 13, color: tokens.inkSecondary }}>
          Home
        </Button>
      }
    >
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
          <Typography sx={{ fontFamily: mono, fontSize: 11, letterSpacing: "0.04em", color: tokens.accentInk }}>
            Play remote
          </Typography>
          <Typography
            component="h1"
            sx={{
              mt: 1.5,
              fontFamily: display,
              fontSize: { xs: "2.75rem", sm: "3.5rem", md: "4rem" },
              fontWeight: 500,
              lineHeight: 1.02,
              letterSpacing: "-0.035em",
              color: tokens.ink,
            }}
          >
            Two devices,{" "}
            <br />
            one ladder.
          </Typography>
          <Typography sx={{ mt: 2, maxWidth: "44ch", fontSize: 16, lineHeight: 1.65, color: tokens.inkSecondary }}>
            Create a room, send the code, and take turns from wherever you are. The board updates as each word
            lands.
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
              Join a room
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: 13, lineHeight: 1.55, color: tokens.inkSecondary }}>
              Enter the code your opponent sent you.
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
                label="Room code"
                placeholder="K7QP"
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
                Join
              </Button>
            </Box>
            <Typography sx={{ mt: 1, fontFamily: mono, fontSize: 10, color: tokens.inkMuted }}>
              4–8 letters or digits. Case does not matter.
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
                  Start a room
                </Typography>
                <Typography sx={{ mt: 0.5, fontSize: 12.5, lineHeight: 1.5, color: tokens.inkSecondary, maxWidth: "34ch" }}>
                  You will get a code to share. Player 1 moves first.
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
                {creating ? "Creating…" : "Create room"}
              </Button>
            </Box>
          </Paper>
        </Box>
      </Box>
    </PageShell>
  );
}