"use client";

import React, { Suspense, useEffect, useState } from "react";
import {
  Badge,
  Box,
  Button,
  IconButton,
  Skeleton,
  Typography,
} from "@mui/material";
import LightbulbRoundedIcon from "@mui/icons-material/LightbulbRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import GamePageContainer from "@/components/game/GamePageContainer";
import GameHeader from "@/components/game/GameHeader";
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

/** Loading placeholder shaped like the puzzle board. */
function PuzzleSkeleton() {
  return (
    <Box role="status" sx={{ flex: 1, display: "flex", alignItems: "flex-start", justifyContent: "center", py: 2 }}>
      <Box
        sx={{
          width: "100%",
          maxWidth: 720,
          py: { xs: 3, sm: 4 },
          display: "flex",
          flexDirection: "column",
          gap: 2,
          alignItems: "center",
        }}
      >
        <Skeleton variant="text" width="38%" height={20} />
        <Box sx={{ display: "flex", gap: 0.25 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton
              key={i}
              data-testid="skeleton-tile"
              variant="rectangular"
              sx={{ width: "1.75rem", height: "2rem", borderRadius: "6px" }}
            />
          ))}
        </Box>
        <Box sx={{ display: "flex", gap: 0.5 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} data-testid="skeleton-tile" variant="rectangular" sx={{ width: "3.5rem", height: "4.5rem", borderRadius: "8px" }} />
          ))}
        </Box>
        <Typography variant="caption" sx={visuallyHidden}>
          Shuffling a puzzle...
        </Typography>
      </Box>
    </Box>
  );
}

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
        againLabel="Replay"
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
        <GameHeader modeLabel="Daily ladder" onNewGame={() => {}} showNewGame={false} />
        <PuzzleSkeleton />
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
          aria-label="Daily ladder board"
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
                {`Daily #${dayNumber}`}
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
                    {streak === 1 ? "1-day streak" : `${streak}-day streak`}
                  </Typography>
                ) : null}
                <Button
                  onClick={replay}
                  aria-label="Restart today's puzzle"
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
                    Restart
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
                    { label: "Moves", value: moves, color: "#5B2A26" },
                    { label: "Par", value: puzzle.par, color: "#575B26" },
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
                    title="Hint: reveal the next word"
                    aria-label="Hint: reveal the next word"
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
          aria-label="Instructions"
          sx={{ width: "100%", maxWidth: 720, mt: 3, px: { xs: 0, sm: 0 } }}
        >
          <RulesCard
            title="Instructions"
            rules={[
              "One puzzle a day, the same for everyone.",
              "Change exactly one letter each move.",
              "Replay an earlier rung to rewind the ladder.",
            ]}
            action={
              <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
                <LightbulbRoundedIcon aria-hidden="true" sx={{ fontSize: 15, color: tokens.inkMuted }} />
                <Typography sx={{ fontSize: 12.5, lineHeight: 1.55, color: tokens.inkSecondary }}>
                  Stuck? Take a hint
                </Typography>
              </Box>
            }
          />
        </Box>
      </Box>

      <Box role="status" sx={visuallyHidden}>
        {lastRewind
          ? `Back to ${lastRewind.word.toUpperCase()}. ${lastRewind.discarded} ${lastRewind.discarded === 1 ? "move" : "moves"} discarded.`
          : ""}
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