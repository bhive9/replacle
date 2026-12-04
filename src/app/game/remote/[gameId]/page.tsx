"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Alert, Box, Button, Skeleton, Typography } from "@mui/material";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { useRemoteGameStream } from "@/hooks/useRemoteGameStream";
import GamePageContainer from "@/components/game/GamePageContainer";
import GameHeader from "@/components/game/GameHeader";
import WordDisplay from "@/components/game/WordDisplay";
import HistoryList from "@/components/game/HistoryList";
import WordInput from "@/components/game/WordInput";
import GameOverScreen from "@/components/game/GameOverScreen";
import TurnCountdown from "@/components/TurnCountdown";
import RulesCard from "@/components/game/RulesCard";
import { mono, tokens } from "@/theme";

function LoadingBoard({ message }: { message: string }) {
  return (
    <GamePageContainer>
      <GameHeader onNewGame={() => {}} showNewGame={false} />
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
      if (!response.ok) throw new Error(data.error || copy.requestFailed);
      setGame(data.game);
      if (endpoint === "move") setInput("");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : copy.requestFailed);
    } finally {
      setBusy(false);
    }
  }

  if (!game) {
    if (streamError) {
      return (
        <GamePageContainer>
          <GameHeader onNewGame={() => {}} showNewGame={false} />
          <Box sx={{ flex: 1, display: "grid", placeItems: "center", py: 4 }}>
            <Alert severity="error" sx={{ maxWidth: 480 }}>
              {streamError}
            </Alert>
          </Box>
        </GamePageContainer>
      );
    }
    return <LoadingBoard message={copy.joiningTheTable} />;
  }

  if (game.status === "waiting" || !game.history.length) {
    return <LoadingBoard message={copy.dealingFirstWord} />;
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
  const players: [string, string] = [game.player1Name ?? copy.fallbackPlayer1, game.player2Name ?? copy.fallbackPlayer2];

  const turnNote = timedOut
    ? copy.turnNoteTimeout
    : isMyTurn
      ? copy.turnNoteYours
      : copy.turnNoteWaiting(currentPlayerName);

  return (
    <GamePageContainer>
      <GameHeader onNewGame={() => void action("restart")} showNewGame={false} />

      {streamError ? (
        <Alert severity="warning" sx={{ mb: 2, flexShrink: 0, fontSize: 13 }}>
          {streamError}
        </Alert>
      ) : null}

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          pb: { xs: 3, lg: 2 },
        }}
      >
        <Box
          component="section"
          aria-label={copy.boardAria}
          sx={{
            width: "100%",
            maxWidth: 720,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box sx={{ pt: 1, flexShrink: 0 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.5,
                flexWrap: "wrap",
              }}
            >
              <Box
                role="group"
                aria-label={copy.turnGroupAria(currentPlayerName)}
                sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}
              >
                <Typography
                  sx={{
                    fontFamily: mono,
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                    color: tokens.inkMuted,
                    flexShrink: 0,
                  }}
                >
                  {copy.nowPlaying}
                </Typography>
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: "#263D5B",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {timedOut ? copy.timeIsUp : isMyTurn ? copy.youAndName(currentPlayerName) : currentPlayerName}
                </Typography>
              </Box>

              <Button
                onClick={() => void action("restart")}
                disabled={busy}
                aria-label={copy.newGameAria}
                variant="outlined"
                startIcon={<RefreshRoundedIcon sx={{ fontSize: "18px !important" }} />}
                sx={{
                  minHeight: 36,
                  px: { xs: 1, sm: 1.5 },
                  fontSize: 12,
                  "& .MuiButton-startIcon": { ml: 0, mr: 0 },
                  "@media (min-width:480px)": {
                    "& .MuiButton-startIcon": { mr: "6px" },
                  },
                }}
              >
                <Box
                  component="span"
                  sx={{ display: "none", "@media (min-width:480px)": { display: "inline" } }}
                >
                  {copy.newGameLabel}
                </Box>
              </Button>
            </Box>

            <Box aria-hidden="true" sx={{ height: "1px", backgroundColor: tokens.hairline, my: 1.5 }} />

            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <Box sx={{ width: 240 }}>
                <TurnCountdown
                  key={game.turnStartTime ?? "no-turn"}
                  turnStartTime={game.turnStartTime}
                  tickMs={250}
                  rounding="ceil"
                  onTimeout={() => setTimedOutForTurn(game.turnStartTime)}
                  compact
                  showBar
                />
              </Box>
            </Box>
          </Box>

          <Box sx={{ px: { xs: 0, sm: 1 }, py: 2.25, flexShrink: 0 }}>
            <WordDisplay word={currentWord} previous={previousWord} highlightChanged={false} size="md" />
          </Box>

          <Box sx={{ flex: 1, minHeight: { xs: 140, lg: 0 }, py: 2, display: "flex", flexDirection: "column" }}>
            <HistoryList
              history={game.history}
              players={players}
              headerAction={
                <Box
                  sx={{
                    px: 1,
                    py: 0.4,
                    borderRadius: "6px",
                    fontFamily: mono,
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                    backgroundColor: "#5B2A26",
                    color: "#ffffff",
                    whiteSpace: "nowrap",
                    lineHeight: 1.4,
                  }}
                >
                  {copy.movesCount(game.history.length - 1)}
                </Box>
              }
            />
          </Box>

          <Box sx={{ py: 2, borderTop: "1px solid " + tokens.hairline, flexShrink: 0 }}>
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
              helperText={busy ? copy.sendingMove : turnNote}
            />
          </Box>
        </Box>

        <Box
          component="section"
          aria-label={copy.rulesSectionAria}
          sx={{ width: "100%", maxWidth: 720, mt: 3 }}
        >
          <RulesCard
            title={copy.rulesTitle}
            rules={copy.rules}
            note={copy.rulesNote(String(gameId), player)}
          />
        </Box>
      </Box>
    </GamePageContainer>
  );
}

export default function RemoteGamePage() {
  return (
    <Suspense fallback={<div>{copy.suspenseFallback}</div>}>
      <RemoteGameInner />
    </Suspense>
  );
}

// Display copy for this page: every rendered or announced string.
const copy = {
  suspenseFallback: "Loading game...",
  joiningTheTable: "Joining the table\u2026",
  dealingFirstWord: "Dealing the first word\u2026",
  requestFailed: "Request failed",
  fallbackPlayer1: "Player 1",
  fallbackPlayer2: "Player 2",
  turnNoteTimeout: "Time is up. Waiting for the result.",
  turnNoteYours: "Your move. Change one letter.",
  turnNoteWaiting: (playerName: string | null | undefined) => `Waiting for ${playerName ?? "your opponent"}.`,
  boardAria: "Ladder board",
  turnGroupAria: (playerName: string | null) => `Turn: ${playerName} to move`,
  nowPlaying: "Now playing",
  timeIsUp: "Time is up",
  youAndName: (playerName: string | null) => `${playerName} (you)`,
  newGameLabel: "New game",
  newGameAria: "New game",
  movesCount: (moves: number) => `Moves ${moves}`,
  sendingMove: "Sending your move\u2026",
  rulesSectionAria: "Instructions",
  rulesTitle: "Instructions",
  rules: [
    "Change exactly one letter on your turn.",
    "Make a real four-letter word with no repeats.",
    "Thirty seconds a turn. The board updates live.",
  ],
  rulesNote: (roomCode: string, playerNumber: number) =>
    `Room ${roomCode.toUpperCase()} \u00b7 you are Player ${playerNumber}. Keep this tab open.`,
} as const;