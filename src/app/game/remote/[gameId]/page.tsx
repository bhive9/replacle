"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Alert, Box, Paper, Skeleton, Typography } from "@mui/material";
import { useRemoteGameStream } from "@/hooks/useRemoteGameStream";
import GamePageContainer from "@/components/game/GamePageContainer";
import GameHeader from "@/components/game/GameHeader";
import WordDisplay from "@/components/game/WordDisplay";
import HistoryList from "@/components/game/HistoryList";
import WordInput from "@/components/game/WordInput";
import GameOverScreen from "@/components/game/GameOverScreen";
import PlayerTurnCard from "@/components/game/PlayerTurnCard";
import RulesCard from "@/components/game/RulesCard";
import { mono, tokens } from "@/theme";

function LoadingBoard({ message }: { message: string }) {
  return (
    <GamePageContainer>
      <GameHeader modeLabel="Remote game" onNewGame={() => {}} newGameDisabled />
      <Box sx={{ flex: 1, display: "grid", placeItems: "center" }} role="status">
        <Box sx={{ textAlign: "center" }}>
          <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center", mb: 2 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" sx={{ width: 46, height: 56, borderRadius: "8px" }} />
            ))}
          </Box>
          <Typography sx={{ fontFamily: mono, fontSize: 11, color: tokens.inkMuted }}>{message}</Typography>
        </Box>
      </Box>
    </GamePageContainer>
  );
}

function RemoteGameInner() {
  const { gameId } = useParams<{ gameId: string }>();
  const search = useSearchParams();
  const player = search.get("player") === "2" ? 2 : 1;
  const { game, setGame, error: streamError } = useRemoteGameStream(gameId);
  const router = useRouter();
  const [input, setInput] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [timedOutForTurn, setTimedOutForTurn] = useState<number | null>(null);

  useEffect(() => {
    if (game?.status === "waiting") router.replace(`/game/remote/join/${gameId}?player=${player}`);
  }, [game?.status, gameId, player, router]);

  async function action(endpoint: "move" | "restart", body: object = {}) {
    setBusy(true);
    setActionError("");
    try {
      const response = await fetch(`/api/remote/game/${gameId}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");
      setGame(data.game);
      if (endpoint === "move") setInput("");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }

  if (!game) {
    if (streamError) {
      return (
        <GamePageContainer>
          <GameHeader modeLabel="Remote game" onNewGame={() => {}} newGameDisabled />
          <Box sx={{ flex: 1, display: "grid", placeItems: "center", py: 4 }}>
            <Alert severity="error" sx={{ maxWidth: 480 }}>
              {streamError}
            </Alert>
          </Box>
        </GamePageContainer>
      );
    }
    return <LoadingBoard message="Joining the table…" />;
  }

  if (game.status === "waiting" || !game.history.length) {
    return <LoadingBoard message="Dealing the first word…" />;
  }

  if (game.status === "game_over") {
    const winnerName = game.winner === 1 ? game.player1Name : game.player2Name;
    const loserName = game.winner === 1 ? game.player2Name : game.player1Name;
    if (!winnerName || !loserName) return null;

    return (
      <GameOverScreen
        winnerName={winnerName}
        loserName={loserName}
        reason={game.endReason ?? null}
        totalWords={game.history.length}
        onPlayAgain={() => void action("restart")}
        playAgainDisabled={busy}
        history={game.history}
      />
    );
  }

  const currentWord = game.history[game.history.length - 1] ?? "";
  const previousWord = game.history[game.history.length - 2];
  const currentPlayerName = game.currentPlayer === 1 ? game.player1Name : game.player2Name;
  const timedOut = timedOutForTurn !== null && timedOutForTurn === game.turnStartTime;
  const isMyTurn = game.currentPlayer === player && !timedOut;
  const players: [string, string] = [game.player1Name ?? "Player 1", game.player2Name ?? "Player 2"];

  const turnNote = timedOut
    ? "Time is up. Waiting for the result."
    : isMyTurn
      ? "Your move. Change one letter."
      : `Waiting for ${currentPlayerName ?? "your opponent"}.`;

  return (
    <GamePageContainer>
      <GameHeader modeLabel="Remote game" onNewGame={() => void action("restart")} newGameDisabled={busy} />

      {streamError ? (
        <Alert severity="warning" sx={{ mb: 2, flexShrink: 0, fontSize: 13 }}>
          {streamError}
        </Alert>
      ) : null}

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 292px" },
          gridTemplateAreas: {
            xs: '"turn" "board" "rules"',
            lg: '"board turn" "board rules"',
          },
          gridTemplateRows: { lg: "auto minmax(0, 1fr)" },
          gap: 2.5,
          pb: { xs: 3, lg: 2 },
        }}
      >
        <Paper
          component="section"
          aria-label="Remote ladder board"
          sx={{
            gridArea: "board",
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            borderRadius: "12px",
            border: "1px solid " + tokens.hairline,
            backgroundColor: tokens.surface,
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              px: { xs: 2, sm: 2.5 },
              py: 2.25,
              borderBottom: "1px solid " + tokens.hairline,
              backgroundColor: tokens.hairline,
              flexShrink: 0,
            }}
          >
            <WordDisplay word={currentWord} previous={previousWord} />
          </Box>

          <Box sx={{ flex: 1, minHeight: { xs: 240, lg: 0 }, px: { xs: 2, sm: 2.5 }, py: 2, display: "flex", flexDirection: "column" }}>
            <HistoryList
              history={game.history}
              layout="alternating"
              players={players}
              headerAction={
                <Typography sx={{ fontFamily: mono, fontSize: 10, color: tokens.inkMuted }}>
                  {game.history.length} {game.history.length === 1 ? "word" : "words"}
                </Typography>
              }
            />
          </Box>

          <Box sx={{ px: { xs: 2, sm: 2.5 }, py: 2, borderTop: "1px solid " + tokens.hairline, flexShrink: 0 }}>
            <WordInput
              value={input}
              onChange={(value) => {
                setInput(value);
                if (actionError) setActionError("");
              }}
              onSubmit={() => void action("move", { player, word: input })}
              disabled={!isMyTurn || busy}
              error={actionError || null}
              onClearError={() => setActionError("")}
              helperText={busy ? "Sending your move…" : turnNote}
            />
          </Box>
        </Paper>

        <Box sx={{ gridArea: "turn", minWidth: 0 }}>
          <PlayerTurnCard
            players={players}
            currentPlayer={game.currentPlayer}
            turnStartTime={game.turnStartTime}
            tickMs={250}
            rounding="ceil"
            onTimeout={() => setTimedOutForTurn(game.turnStartTime)}
            note={turnNote}
            viewer={player}
          />
        </Box>

        <Box sx={{ gridArea: "rules", minWidth: 0 }}>
          <RulesCard
            title="Remote play"
            rules={[
              "Change exactly one letter on your turn.",
              "Make a real four-letter word with no repeats.",
              "Thirty seconds a turn. The board updates live.",
            ]}
            note={`Room ${String(gameId).toUpperCase()} · you are Player ${player}. Keep this tab open.`}
          />
        </Box>
      </Box>
    </GamePageContainer>
  );
}

export default function RemoteGamePage() {
  return (
    <Suspense fallback={<div>Loading game...</div>}>
      <RemoteGameInner />
    </Suspense>
  );
}