"use client";

import React, { Suspense, useEffect, useState } from "react";
import {
  Badge,
  Box,
  Button,
  IconButton,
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
import ShareButton from "@/components/game/ShareButton";
import { useDailyGame } from "@/hooks/useDailyGame";
import { buildDailyShareText } from "@/lib/share-result";
import { display, mono, tokens } from "@/theme";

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

function DailyGameInner() {
  const [dictionary, setDictionary] = useState<Set<string>>(new Set());
  const [answerPool, setAnswerPool] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [input, setInput] = useState("");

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

  const { status, puzzle, dayNumber, history, error, hintsUsed, lastRewind, streak, play, hint, replay, clearError } =
    useDailyGame(!isLoading && dictionary.size > 0 && answerPool.size > 0, dictionary, answerPool);

  const submit = () => {
    play(input);
    setInput("");
  };

  const moves = history.length - 1;

  if (status === "won" && puzzle) {
    return (
      <SoloWinScreen
        moves={moves}
        par={puzzle.par}
        target={puzzle.target}
        hintsUsed={hintsUsed}
        onPlayAgain={replay}
        againLabel={copy.replayLabel}
        history={history}
        shareText={() =>
          buildDailyShareText({
            dayNumber,
            history,
            par: puzzle.par,
            hintsUsed,
            streak,
          })
        }
      />
    );
  }

  if (isLoading || !puzzle) {
    return (
      <GamePageContainer>
        <GameHeader modeLabel={copy.modeLabel} onNewGame={() => {}} showNewGame={false} />
        <BoardSkeleton />
      </GamePageContainer>
    );
  }

  const current = history[history.length - 1] ?? puzzle.start;
  const previous = history[history.length - 2];

  return (
    <GamePageContainer>
      <GameHeader modeLabel="Daily ladder" onNewGame={() => {}} showNewGame={false} />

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
              <Typography sx={{ fontFamily: mono, fontSize: 12, fontWeight: 600, color: tokens.inkSecondary }}>
                {copy.puzzleLabel(dayNumber)}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                {streak > 0 ? (
                  <Typography
                    sx={{
                      px: 1,
                      py: 0.4,
                      borderRadius: "6px",
                      fontFamily: mono,
                      fontSize: 10,
                      fontWeight: 600,
                      letterSpacing: "0.05em",
                      textTransform: "uppercase",
                      backgroundColor: tokens.accentSoft,
                      color: tokens.accentInk,
                      lineHeight: 1.4,
                    }}
                  >
                    {copy.streakChip(streak)}
                  </Typography>
                ) : null}
                <Button
                  onClick={replay}
                  aria-label={copy.restartAria}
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
                    {copy.restartLabel}
                  </Box>
                </Button>
              </Box>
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
    </GamePageContainer>
  );
}

export default function DailyGame() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DailyGameInner />
    </Suspense>
  );
}

// Display copy for this page: every rendered or announced string.
const copy = {
  modeLabel: "Daily ladder",
  boardAria: "Daily ladder board",
  puzzleLabel: (dayNumber: number) => `Daily #${dayNumber}`,
  streakChip: (streak: number) => (streak === 1 ? "1-day streak" : `${streak}-day streak`),
  restartLabel: "Restart",
  restartAria: "Restart today's puzzle",
  movesStatLabel: "Moves",
  parStatLabel: "Par",
  hintTitle: "Hint: reveal the next word",
  hintAction: "Stuck? Take a hint",
  rulesSectionAria: "Instructions",
  rulesTitle: "Instructions",
  rules: [
    "One puzzle a day, the same for everyone.",
    "Change exactly one letter each move.",
    "Replay an earlier rung to rewind the ladder.",
  ],
  rewindAnnouncement: (word: string, discarded: number) =>
    `Back to ${word.toUpperCase()}. ${discarded} ${discarded === 1 ? "move" : "moves"} discarded.`,
  replayLabel: "Replay",
} as const;