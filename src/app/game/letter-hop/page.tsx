"use client";

import React, { Suspense, useEffect, useState } from "react";
import {
  Badge,
  Box,
  Button,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from "@mui/material";
import LightbulbRoundedIcon from "@mui/icons-material/LightbulbRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import GamePageContainer from "@/components/game/GamePageContainer";
import GameHeader from "@/components/game/GameHeader";
import BoardSkeleton from "@/components/game/BoardSkeleton";
import HistoryList from "@/components/game/HistoryList";
import WordInput from "@/components/game/WordInput";
import SoloWinScreen from "@/components/game/SoloWinScreen";
import LadderGoal from "@/components/game/LadderGoal";
import WordDisplay from "@/components/game/WordDisplay";
import RulesCard from "@/components/game/RulesCard";
import { useSoloGame } from "@/hooks/useSoloGame";
import { SoloDifficulty } from "@/lib/solo-game";
import { display, mono, tokens } from "@/theme";

const DIFFICULTIES: SoloDifficulty[] = ["easy", "medium", "hard"];
const DIFFICULTY_KEY = "replacle:solo-difficulty";

const visuallyHidden = {
  position: "absolute",
  width: "0.0625rem",
  height: "0.0625rem",
  margin: "-0.0625rem",
  padding: 0,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
} as const;

function SoloGameInner() {
  const [dictionary, setDictionary] = useState<Set<string>>(new Set());
  const [answerPool, setAnswerPool] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [input, setInput] = useState("");
  const [difficulty, setDifficulty] = useState<SoloDifficulty>("medium");
  const [difficultySynced, setDifficultySynced] = useState(false);
  const [pendingDifficulty, setPendingDifficulty] = useState<SoloDifficulty | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/data/dictionary-4.txt").then((res) => res.text()),
      fetch("/data/common-words.txt").then((res) => res.text()),
    ])
      .then(([dictText, poolText]) => {
        setDictionary(new Set(dictText.split("\n").filter(Boolean)));
        setAnswerPool(new Set(poolText.split("\n").filter(Boolean)));
      })
      .catch((err) => console.error("Failed to load dictionary", err))
      .finally(() => setIsLoading(false));
  }, []);

  if (!difficultySynced && typeof window !== "undefined") {
    setDifficultySynced(true);
    const saved = localStorage.getItem(DIFFICULTY_KEY);
    if (saved === "easy" || saved === "medium" || saved === "hard") setDifficulty(saved);
  }

  const { status, puzzle, history, error, hintsUsed, lastRewind, play, newGame, hint, clearError } =
    useSoloGame(!isLoading && dictionary.size > 0 && answerPool.size > 0, dictionary, difficulty, answerPool);

  const submit = () => {
    play(input);
    setInput("");
  };

  const moves = history.length - 1;

  const applyDifficulty = (d: SoloDifficulty) => {
    setDifficulty(d);
    localStorage.setItem(DIFFICULTY_KEY, d);
    newGame(d);
    setPendingDifficulty(null);
  };

  const pickDifficulty = (d: SoloDifficulty) => {
    if (moves === 0) applyDifficulty(d);
    else setPendingDifficulty(d);
  };

  if (status === "won" && puzzle) {
    return (
      <SoloWinScreen
        moves={moves}
        par={puzzle.par}
        target={puzzle.target}
        hintsUsed={hintsUsed}
        onPlayAgain={() => newGame(difficulty)}
        history={history}
      />
    );
  }

  if (isLoading || !puzzle) {
    return (
      <GamePageContainer>
        <GameHeader modeLabel={copy.modeLabel} onNewGame={() => newGame(difficulty)} />
        <BoardSkeleton />
      </GamePageContainer>
    );
  }

  const current = history[history.length - 1] ?? puzzle.start;
  const previous = history[history.length - 2];

  return (
    <GamePageContainer>
      <GameHeader modeLabel={copy.modeLabel} onNewGame={() => newGame(difficulty)} showNewGame={false} />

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
                aria-label={copy.difficultyGroupAria}
                sx={{
                  display: "flex",
                  gap: 0.5,
                  p: 0.25,
                  borderRadius: "10px",
                  border: "1px solid " + tokens.hairline,
                }}
              >
                {DIFFICULTIES.map((d) => {
                  const selected = difficulty === d;
                  return (
                    <Button
                      key={d}
                      onClick={() => pickDifficulty(d)}
                      aria-pressed={selected}
                      variant="text"
                      sx={{
                        minWidth: 0,
                        minHeight: 36,
                        px: 1.25,
                        borderRadius: "8px",
                        fontSize: 12,
                        fontWeight: 600,
                        color: tokens.inkSecondary,
                        backgroundColor: "transparent",
                        border: "none",
                        WebkitTapHighlightColor: "transparent",
                        // Styled from the aria-pressed attribute so a tap
                        // reflects immediately on touch devices, without
                        // waiting for a re-render to swap style classes.
                        "&[aria-pressed='true']": {
                          color: "#263D5B",
                          textDecoration: "underline",
                          textUnderlineOffset: 4,
                          textDecorationColor: "#263D5B",
                        },
                        "&:hover": { backgroundColor: "transparent", color: "#263D5B" },
                      }}
                    >
                      {copy.difficultyLabel(d)}
                    </Button>
                  );
                })}
              </Box>

              <Button
                onClick={() => newGame(difficulty)}
                disabled={!difficultySynced}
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

            <Box
              aria-hidden="true"
              sx={{ height: "1px", backgroundColor: tokens.hairline, my: 1.5 }}
            />

            <Box>
              <LadderGoal start={puzzle.start} target={puzzle.target} par={puzzle.par} />
            </Box>
          </Box>

          <Box
            sx={{
              px: { xs: 0, sm: 1 },
              py: 2.25,
              flexShrink: 0,
            }}
          >
            <WordDisplay
              word={current}
              previous={previous}
              highlightChanged={false}
              size="md"
            />
          </Box>

          <Box sx={{ flex: 1, minHeight: { xs: 140, lg: 0 }, py: 2, display: "flex", flexDirection: "column" }}>
            <HistoryList
              history={history}
              layout="linear"
              headerAction={
                <>
                  {[
                    { label: copy.movesStatLabel, value: moves, color: "#5B2A26" },
                    { label: copy.parStatLabel, value: puzzle.par, color: "#575B26" },
                  ].map((stat) => (
                    <Box
                      key={stat.label}
                      sx={{
                        px: 1,
                        py: 0.4,
                        borderRadius: "6px",
                        fontFamily: mono,
                        fontSize: 10,
                        fontWeight: 600,
                        letterSpacing: "0.05em",
                        textTransform: "uppercase",
                        backgroundColor: stat.color,
                        color: "#ffffff",
                        whiteSpace: "nowrap",
                        lineHeight: 1.4,
                      }}
                    >
                      {stat.label} {stat.value}
                    </Box>
                  ))}
                  <IconButton
                    onClick={hint}
                    title={copy.hintTitle}
                    aria-label={copy.hintTitle}
                    sx={{ width: "2.5rem", height: "2.5rem" }}
                  >
                    {hintsUsed > 0 ? (
                      <Badge badgeContent={hintsUsed} color="primary" sx={{ "& .MuiBadge-badge": { fontSize: 9, minWidth: 15, height: 15 } }}>
                        <LightbulbRoundedIcon sx={{ fontSize: 17 }} />
                      </Badge>
                    ) : (
                      <LightbulbRoundedIcon sx={{ fontSize: 17 }} />
                    )}
                  </IconButton>
                </>
              }
            />
          </Box>

          <Box sx={{ py: 2, borderTop: "1px solid " + tokens.hairline, flexShrink: 0 }}>
            <WordInput value={input} onChange={setInput} onSubmit={submit} error={error} onClearError={clearError} helperText="" />
          </Box>
        </Box>

        <Box
          component="section"
          aria-label={copy.rulesSectionAria}
          sx={{ width: "100%", maxWidth: 720, mt: 3, px: { xs: 0, sm: 0 } }}
        >
          <RulesCard
            title={copy.rulesTitle}
            rules={copy.rules}
            action={
              <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
                <LightbulbRoundedIcon aria-hidden="true" sx={{ fontSize: 15, color: tokens.inkMuted }} />
                <Typography sx={{ fontSize: 12.5, lineHeight: 1.55, color: tokens.inkSecondary }}>
                  {copy.hintAction}
                </Typography>
              </Box>
            }
          />
        </Box>
      </Box>

      <Box role="status" sx={visuallyHidden}>
        {lastRewind ? copy.rewindAnnouncement(lastRewind.word, lastRewind.discarded) : ""}
      </Box>

      <Dialog open={pendingDifficulty !== null} onClose={() => setPendingDifficulty(null)} aria-labelledby="difficulty-dialog-title">
        <DialogTitle id="difficulty-dialog-title" sx={{ fontFamily: display, fontSize: 24, fontWeight: 600 }}>
          {copy.dialogTitle}
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: tokens.inkSecondary }}>
            {pendingDifficulty ? copy.dialogBody(pendingDifficulty) : ""}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 1, gap: 1 }}>
          <Button onClick={() => setPendingDifficulty(null)} variant="outlined">
            {copy.cancelLabel}
          </Button>
          <Button onClick={() => pendingDifficulty && applyDifficulty(pendingDifficulty)} variant="contained" autoFocus>
            {copy.confirmLabel}
          </Button>
        </DialogActions>
      </Dialog>
    </GamePageContainer>
  );
}

export default function SoloGame() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SoloGameInner />
    </Suspense>
  );
}

// Display copy for this page: every rendered or announced string.
const copy = {
  modeLabel: "Letter Hop",
  boardAria: "Letter Hop board",
  difficultyGroupAria: "Difficulty",
  difficultyLabel: (difficulty: SoloDifficulty) =>
    difficulty.charAt(0).toUpperCase() + difficulty.slice(1),
  newGameLabel: "New game",
  newGameAria: "New game",
  movesStatLabel: "Moves",
  parStatLabel: "Par",
  hintTitle: "Hint: reveal the next word",
  hintAction: "Stuck? Take a hint",
  rulesSectionAria: "Instructions",
  rulesTitle: "Instructions",
  rules: [
    "Change exactly one letter each move.",
    "Every rung must be a real four-letter word.",
    "Replay an earlier rung to rewind the ladder.",
  ],
  rewindAnnouncement: (word: string, discarded: number) =>
    `Back to ${word.toUpperCase()}. ${discarded} ${discarded === 1 ? "move" : "moves"} discarded.`,
  dialogTitle: "Start over?",
  dialogBody: (difficulty: SoloDifficulty) =>
    `Switching to ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} starts a fresh puzzle and your current ladder will be discarded.`,
  cancelLabel: "Cancel",
  confirmLabel: "Start over",
} as const;