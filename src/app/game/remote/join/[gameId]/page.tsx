"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Alert, Box, Button, Paper, TextField, Typography } from "@mui/material";
import PageShell from "@/components/ui/PageShell";
import RoomCodeCard from "@/components/game/RoomCodeCard";
import { useRemoteGameStream } from "@/hooks/useRemoteGameStream";
import { display, mono, tokens } from "@/theme";

export default function RemoteJoinPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <WaitingRoom />
    </Suspense>
  );
}

function SeatStatus({ ready, empty }: { ready: boolean; empty?: boolean }) {
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        fontFamily: mono,
        fontSize: 10,
        letterSpacing: "0.03em",
        color: empty ? tokens.inkMuted : ready ? tokens.success : tokens.inkSecondary,
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          width: 5,
          height: 5,
          borderRadius: "50%",
          backgroundColor: empty ? tokens.hairlineStrong : ready ? tokens.success : tokens.inkMuted,
        }}
      />
      {empty ? "open" : ready ? "ready" : "not ready"}
    </Box>
  );
}

function WaitingRoom() {
  const { gameId } = useParams<{ gameId: string }>();
  const router = useRouter();
  const search = useSearchParams();
  const player = search.get("player") === "1" ? 1 : 2;
  const [name, setName] = useState("");
  const { game, setGame, error: streamError } = useRemoteGameStream(gameId);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (game && game.status !== "waiting") {
      router.replace(`/game/remote/${gameId}?player=${player}`);
    }
  }, [game, gameId, player, router]);

  const myReady = player === 1 ? Boolean(game?.player1Ready) : Boolean(game?.player2Ready);
  const opponentName = player === 1 ? game?.player2Name : game?.player1Name;
  const opponentReady = player === 1 ? Boolean(game?.player2Ready) : Boolean(game?.player1Ready);

  async function ready() {
    setBusy(true);
    setError("");
    try {
      const steps = [
        ["name", { player, name: name.trim() }],
        ["ready", { player }],
      ] as const;
      for (const [endpoint, body] of steps) {
        const response = await fetch(`/api/remote/game/${gameId}/${endpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not join room");
        setGame(data.game);
        if (data.game.status !== "waiting") {
          router.replace(`/game/remote/${gameId}?player=${player}`);
          return;
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join room");
    } finally {
      setBusy(false);
    }
  }

  const canReady = Boolean(name.trim()) && Boolean(game) && !myReady && !busy;

  return (
    <PageShell
      maxWidth={960}
      modeLabel="Remote room"
      headerRight={
        <Button component="a" href="/" variant="text" sx={{ minHeight: 44, fontSize: 13, color: tokens.inkSecondary }}>
          Leave room
        </Button>
      }
    >
      <Box component="main" sx={{ flex: 1, py: { xs: 4, sm: 6 }, maxWidth: 760, width: "100%", mx: "auto" }}>
        <Typography sx={{ fontFamily: mono, fontSize: 11, letterSpacing: "0.04em", color: tokens.accentInk }}>
          Remote room
        </Typography>
        <Typography
          component="h1"
          sx={{
            mt: 1,
            fontFamily: display,
            fontSize: { xs: "2.5rem", sm: "3.25rem" },
            fontWeight: 500,
            lineHeight: 1.04,
            letterSpacing: "-0.03em",
            color: tokens.ink,
          }}
        >
          {myReady ? "You are in. Waiting on your opponent." : "Take a seat."}
        </Typography>
        <Typography sx={{ mt: 1.25, maxWidth: "52ch", fontSize: 15, lineHeight: 1.6, color: tokens.inkSecondary }}>
          The game starts as soon as both players are ready. Keep this tab open.
        </Typography>

        {(error || streamError) ? (
          <Alert severity="error" sx={{ mt: 2.5, fontSize: 13 }}>
            {error || streamError}
          </Alert>
        ) : null}

        <Box sx={{ mt: 3 }}>
          <RoomCodeCard roomId={gameId} invitePlayer={player === 1 ? 2 : 1} />
        </Box>

        <Box
          sx={{
            mt: 2,
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          <Paper
            component="section"
            aria-labelledby="your-seat-heading"
            sx={{
              p: 2.5,
              borderRadius: "12px",
              border: "1px solid " + (myReady ? tokens.hairline : tokens.accent),
              backgroundColor: tokens.surface,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
              <Typography
                id="your-seat-heading"
                component="h2"
                sx={{ fontFamily: display, fontSize: 20, fontWeight: 600, letterSpacing: "-0.01em" }}
              >
                You · Player {player}
              </Typography>
              <SeatStatus ready={myReady} />
            </Box>

            {myReady ? (
              <>
                <Typography sx={{ mt: 2, fontFamily: display, fontSize: 26, fontWeight: 500, lineHeight: 1.15 }}>
                  {name}
                </Typography>
                <Typography sx={{ mt: 0.5, fontSize: 12.5, lineHeight: 1.5, color: tokens.inkSecondary }}>
                  Ready. The opening word lands when both seats are filled.
                </Typography>
              </>
            ) : (
              <>
                <TextField
                  label="Your name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && canReady) void ready();
                  }}
                  fullWidth
                  disabled={busy}
                  slotProps={{ htmlInput: { maxLength: 40, autoComplete: "nickname" } }}
                  sx={{ mt: 2, "& .MuiOutlinedInput-root": { height: 52, borderRadius: "10px", backgroundColor: tokens.tile } }}
                />
                <Typography sx={{ mt: 1, fontSize: 11.5, lineHeight: 1.5, color: tokens.inkMuted }}>
                  This is the name your opponent sees
                </Typography>
                <Button
                  onClick={() => void ready()}
                  disabled={!canReady}
                  variant="contained"
                  size="large"
                  sx={{ mt: 2, width: "100%" }}
                >
                  {busy ? "Getting ready…" : "Ready"}
                </Button>
              </>
            )}
          </Paper>

          <Paper
            component="section"
            aria-labelledby="opponent-seat-heading"
            sx={{
              p: 2.5,
              borderRadius: "12px",
              border: "1px dashed " + tokens.hairlineStrong,
              backgroundColor: "transparent",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
              <Typography
                id="opponent-seat-heading"
                component="h2"
                sx={{ fontFamily: display, fontSize: 20, fontWeight: 600, letterSpacing: "-0.01em" }}
              >
                Opponent · Player {player === 1 ? 2 : 1}
              </Typography>
              <SeatStatus ready={opponentReady} empty={!opponentName} />
            </Box>
            <Box aria-live="polite" sx={{ mt: 2, flex: 1 }}>
              {opponentName ? (
                <>
                  <Typography sx={{ fontFamily: display, fontSize: 26, fontWeight: 500, lineHeight: 1.15 }}>
                    {opponentName}
                  </Typography>
                  <Typography sx={{ mt: 0.5, fontSize: 12.5, lineHeight: 1.5, color: tokens.inkSecondary }}>
                    {opponentReady ? "Ready and waiting at the table" : "Joined the room. Not ready yet."}
                  </Typography>
                </>
              ) : (
                <>
                  <Typography sx={{ fontSize: 14, color: tokens.inkSecondary }}>
                    The other seat is still open
                  </Typography>
                  <Typography sx={{ mt: 0.5, fontSize: 12, lineHeight: 1.5, color: tokens.inkMuted }}>
                    Send the room link above. This page updates on its own.
                  </Typography>
                </>
              )}
            </Box>
          </Paper>
        </Box>

        <Typography sx={{ mt: 2.5, fontFamily: mono, fontSize: 10, lineHeight: 1.6, color: tokens.inkMuted }}>
          Both ready → first word dealt → 30 seconds a turn.
        </Typography>
      </Box>
    </PageShell>
  );
}