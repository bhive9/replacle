"use client";

import React, { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { Box, Paper, Typography } from "@mui/material";
import { isOneLetterDifferent, checkGameOver, TURN_TIME_LIMIT } from "@/lib/game-logic";
import GamePageContainer from "@/components/game/GamePageContainer";
import GameHeader from "@/components/game/GameHeader";
import WordDisplay from "@/components/game/WordDisplay";
import HistoryList from "@/components/game/HistoryList";
import WordInput from "@/components/game/WordInput";
import GameOverScreen from "@/components/game/GameOverScreen";
import PlayerTurnCard from "@/components/game/PlayerTurnCard";
import RulesCard from "@/components/game/RulesCard";
import { mono, tokens } from "@/theme";

import { GameState } from "@/lib/game-state";

function LocalGameInner() {
  const { gameId } = useParams();
  const router = useRouter();

  const [gameState, setGameState] = useState<GameState | null>(null);
  const [input, setInput] = useState("");
  const [dictionary, setDictionary] = useState<Set<string>>(new Set());
  const [startingWords, setStartingWords] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const startedRef = useRef(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [dictRes, startRes] = await Promise.all([
          fetch("/data/dictionary-4.txt"),
          fetch("/data/starting_words.txt"),
        ]);
        const dictText = await dictRes.text();
        const startText = await startRes.text();

        setDictionary(new Set(dictText.split("\n").map((w) => w.trim().toLowerCase())));
        setStartingWords(
          startText
            .split("\n")
            .map((w) => w.trim().toLowerCase())
            .filter((w) => w.length === 4)
        );
      } catch (err) {
        console.error("Failed to load game data", err);
      }
    }
    loadData();
  }, []);

  const saveGameState = useCallback(
    async (newState: GameState) => {
      if (!gameId) return;
      try {
        await fetch(`/api/local/game/${gameId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newState),
        });
      } catch (err) {
        console.error("Failed to save game", err);
      }
    },
    [gameId]
  );

  const startNewGame = useCallback(() => {
    if (!gameState || startingWords.length === 0) return;

    const randomWord = startingWords[Math.floor(Math.random() * startingWords.length)];
    const now = Date.now();

    const newState: GameState = {
      ...gameState,
      history: [randomWord],
      currentPlayer: 1,
      status: "playing",
      winner: null,
      error: null,
      turnStartTime: now,
      timeRemaining: TURN_TIME_LIMIT,
      endReason: null,
    };

    setGameState(newState);
    setInput("");
    saveGameState(newState);
  }, [gameState, startingWords, saveGameState]);

  useEffect(() => {
    let cancelled = false;
    async function loadGame() {
      if (!gameId) return;
      try {
        const res = await fetch(`/api/local/game/${gameId}`);
        if (res.ok) {
          const data = await res.json();
          if (cancelled) return;
          setGameState((prev) => {
            // A second in-flight fetch must not overwrite a game we already
            // started from setup; that race left the board on "Starting…".
            if (startedRef.current && data.game.status === "setup") return prev;
            return data.game;
          });
        } else if (res.status === 404) {
          router.push("/");
        } else {
          const text = await res.text();
          console.error("Failed to load game:", res.status, text);
          throw new Error(`Failed to load game: ${res.status} ${text}`);
        }
      } catch (err) {
        console.error("Failed to load game", err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    loadGame();
    return () => {
      cancelled = true;
    };
  }, [gameId, router]);

  useEffect(() => {
    if (startedRef.current) return;
    if (!gameState || gameState.status !== "setup") return;
    if (startingWords.length === 0) return;

    startedRef.current = true;
    // eslint-disable-next-line
    startNewGame();
  }, [gameState?.status, startingWords.length, gameState, startNewGame]);

  const turnStartTime = gameState?.turnStartTime ?? null;

  const handleTimeout = useCallback(() => {
    if (!gameState || gameState.status !== "playing") return;
    const newState: GameState = {
      ...gameState,
      status: "game_over",
      winner: gameState.currentPlayer === 1 ? 2 : 1,
      timeRemaining: 0,
      endReason: "timeout",
      turnStartTime: null,
    };
    setGameState(newState);
    saveGameState(newState);
  }, [gameState, saveGameState]);

  const handleMove = useCallback(() => {
    if (!gameState || !input.trim()) return;

    const word = input.trim().toLowerCase();
    const lastWord = gameState.history[gameState.history.length - 1];
    const fail = (message: string) => {
      setGameState((s) => (s ? { ...s, error: message } : s));
    };

    if (word.length !== 4) {
      fail("Word must be 4 letters long");
      return;
    }
    if (gameState.history.includes(word)) {
      fail("Word already used");
      return;
    }
    if (!dictionary.has(word)) {
      fail("That's not in my dictionary");
      return;
    }
    if (!isOneLetterDifferent(lastWord, word)) {
      fail("Must change exactly one letter");
      return;
    }

    const newHistory = [...gameState.history, word];
    const gameOver = checkGameOver(word, dictionary, newHistory);
    const now = Date.now();

    const newState: GameState = {
      ...gameState,
      history: newHistory,
      currentPlayer: gameState.currentPlayer === 1 ? 2 : 1,
      status: gameOver ? "game_over" : "playing",
      winner: gameOver ? gameState.currentPlayer : null,
      error: null,
      turnStartTime: gameOver ? null : now,
      timeRemaining: gameOver ? 0 : TURN_TIME_LIMIT,
      endReason: gameOver ? "no_moves" : null,
    };

    setGameState(newState);
    setInput("");
    saveGameState(newState);
  }, [gameState, input, dictionary, saveGameState]);

  if (isLoading) {
    return (
      <GamePageContainer>
        <GameHeader modeLabel="Pass and play" onNewGame={() => {}} />
        <Box sx={{ flex: 1, display: "grid", placeItems: "center" }} role="status">
          <Box sx={{ textAlign: "center" }}>
            <Typography sx={{ fontFamily: mono, fontSize: 11, color: tokens.inkMuted }}>Setting the table</Typography>
            <Typography sx={{ mt: 1, fontSize: 14, color: tokens.inkSecondary }}>Loading the word list…</Typography>
          </Box>
        </Box>
      </GamePageContainer>
    );
  }

  if (!gameState) {
    return (
      <GamePageContainer>
        <GameHeader modeLabel="Pass and play" onNewGame={() => {}} />
        <Box sx={{ flex: 1, display: "grid", placeItems: "center" }}>
          <Typography sx={{ fontSize: 16, color: tokens.inkSecondary }}>Game not found.</Typography>
        </Box>
      </GamePageContainer>
    );
  }

  if (gameState.status === "game_over") {
    const winnerName = gameState.winner === 1 ? gameState.player1Name : gameState.player2Name;
    const loserName = gameState.winner === 1 ? gameState.player2Name : gameState.player1Name;

    return (
      <GameOverScreen
        winnerName={winnerName}
        loserName={loserName}
        reason={gameState.endReason ?? null}
        totalWords={gameState.history.length}
        onPlayAgain={startNewGame}
        history={gameState.history}
      />
    );
  }

  if (gameState.status === "setup" || !gameState.history?.length) {
    return (
      <GamePageContainer>
        <GameHeader onNewGame={startNewGame} modeLabel="Pass and play" />
        <Box sx={{ flex: 1, display: "grid", placeItems: "center" }} role="status">
          <Box sx={{ textAlign: "center" }}>
            <Typography sx={{ fontFamily: mono, fontSize: 11, color: tokens.inkMuted }}>Setting the table</Typography>
            <Typography sx={{ mt: 1, fontSize: 14, color: tokens.inkSecondary }}>Choosing a starting word…</Typography>
          </Box>
        </Box>
      </GamePageContainer>
    );
  }

  const currentWord = gameState.history[gameState.history.length - 1] ?? "";
  const previousWord = gameState.history[gameState.history.length - 2];
  const currentPlayerName = gameState.currentPlayer === 1 ? gameState.player1Name : gameState.player2Name;
  const players: [string, string] = [gameState.player1Name, gameState.player2Name];

  return (
    <GamePageContainer>
      <GameHeader modeLabel="Pass and play" onNewGame={startNewGame} />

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
          aria-label="Ladder board"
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
              history={gameState.history}
              layout="alternating"
              players={players}
              headerAction={
                <Typography sx={{ fontFamily: mono, fontSize: 10, color: tokens.inkMuted }}>
                  {gameState.history.length} {gameState.history.length === 1 ? "word" : "words"}
                </Typography>
              }
            />
          </Box>

          <Box sx={{ px: { xs: 2, sm: 2.5 }, py: 2, borderTop: "1px solid " + tokens.hairline, flexShrink: 0 }}>
            <WordInput
              value={input}
              onChange={setInput}
              onSubmit={handleMove}
              error={gameState.error}
              onClearError={() => setGameState((s) => (s ? { ...s, error: null } : s))}
            />
          </Box>
        </Paper>

        <Box sx={{ gridArea: "turn", minWidth: 0 }}>
          <PlayerTurnCard
            players={players}
            currentPlayer={gameState.currentPlayer}
            turnStartTime={turnStartTime}
            onTimeout={handleTimeout}
            note={`Pass the device to ${currentPlayerName}.`}
          />
        </Box>

        <Box sx={{ gridArea: "rules", minWidth: 0 }}>
          <RulesCard
            title="Pass and play"
            rules={[
              "Change exactly one letter, then pass the device.",
              "Make a real four-letter word with no repeats.",
              "You have thirty seconds. Run out and the turn is lost.",
            ]}
            note="The changed letter is highlighted on the current word and every rung below"
          />
        </Box>
      </Box>
    </GamePageContainer>
  );
}

export default function LocalGame() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LocalGameInner />
    </Suspense>
  );
}