"use client";

import { useCallback, useState } from "react";
import { DailyPuzzle, DailyResult, DailyStreak, activeStreak, dateKey, dayNumber, getDailyPuzzle, loadDailyResult, loadStreak, recordDailyWin, saveDailyResult } from "@/lib/daily";
import { shortestPath, validateSoloMove } from "@/lib/solo-game";

export type DailyStatus = "loading" | "playing" | "won";

interface SavedDailyRun {
  date: string;
  history: string[];
  hintsUsed?: number;
}

const RUN_KEY = "replacle:daily-run";

/**
 * The daily ladder: the same puzzle for everyone that day, in-progress run
 * persisted per device, and the streak recorded exactly once per day.
 */
export function useDailyGame(ready: boolean, dictionary: Set<string>, answerPool: Set<string> = dictionary) {
  const [puzzle, setPuzzle] = useState<DailyPuzzle | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [status, setStatus] = useState<DailyStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [streak, setStreak] = useState<DailyStreak>({ count: 0, lastCompleted: "" });
  const [result, setResult] = useState<DailyResult | null>(null);
  const [lastRewind, setLastRewind] = useState<{ word: string; discarded: number } | null>(null);

  const begin = useCallback(
    (dictionary: Set<string>, answerPool: Set<string>) => {
      const today = dateKey();
      const daily = getDailyPuzzle(answerPool);
      setStreak(loadStreak());
      setPuzzle(daily);

      const savedResult = loadDailyResult(today);
      let run: SavedDailyRun | null = null;
      try {
        const raw = localStorage.getItem(RUN_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as SavedDailyRun;
          // An old run only replays if it is today's puzzle from the start.
          if (saved?.date === today && saved.history[0] === daily.start) run = saved;
        }
      } catch {
        run = null;
      }

      if (savedResult && savedResult.start === daily.start && !run) {
        // Solved earlier today, and the record matches today's puzzle:
        // show that result, ready to replay.
        setResult(savedResult);
        setHistory(savedResult.history);
        setHintsUsed(savedResult.hintsUsed ?? 0);
        setStatus("won");
        return;
      }

      const resumed = run ?? { date: today, history: [daily.start], hintsUsed: 0 };
      setHistory(resumed.history);
      setHintsUsed(resumed.hintsUsed ?? 0);
      setStatus("playing");
    },
    [answerPool]
  );

  const [initializedFor, setInitializedFor] = useState<Set<string> | null>(null);
  if (ready && dictionary.size > 0 && initializedFor !== dictionary) {
    setInitializedFor(dictionary);
    begin(dictionary, answerPool);
  }

  const persistRun = useCallback(
    (daily: DailyPuzzle, nextHistory: string[], hints: number) => {
      try {
        localStorage.setItem(
          RUN_KEY,
          JSON.stringify({ date: dateKey(), history: nextHistory, hintsUsed: hints } satisfies SavedDailyRun)
        );
      } catch {
        // Private storage: the run just won't survive a reload.
      }
    },
    []
  );

  const play = useCallback(
    (word: string) => {
      if (status !== "playing" || !puzzle) return;
      const result = validateSoloMove(history, puzzle.target, word, dictionary);
      if (!result.accepted) {
        setError(result.error);
        return;
      }
      const nextHistory =
        result.rewindTo !== undefined
          ? history.slice(0, result.rewindTo + 1)
          : [...history, word.trim().toLowerCase()];
      if (result.rewindTo !== undefined) {
        setLastRewind({
          word: word.trim().toLowerCase(),
          discarded: history.length - 1 - result.rewindTo,
        });
      } else {
        setLastRewind(null);
      }
      setHistory(nextHistory);
      setError(null);

      if (result.won) {
        const day = dateKey();
        const fresh = !loadDailyResult(day);
        saveDailyResult({
          date: day,
          start: puzzle.start,
          history: nextHistory,
          par: puzzle.par,
          hintsUsed,
        });
        if (fresh) setStreak(recordDailyWin(day));
        setResult(loadDailyResult(day));
        localStorage.removeItem(RUN_KEY);
        setStatus("won");
      } else {
        persistRun(puzzle, nextHistory, hintsUsed);
      }
    },
    [status, puzzle, history, hintsUsed, dictionary, persistRun]
  );

  const hint = useCallback(() => {
    if (status !== "playing" || !puzzle || history.length === 0) return;
    const path = shortestPath(history[history.length - 1], puzzle.target, answerPool);
    if (!path || path.length < 2) return;
    play(path[1]);
    const nextHints = hintsUsed + 1;
    setHintsUsed(nextHints);
    // A hint that wins the game has already saved the daily result with the
    // stale count; correct it so the record and share text are honest.
    const savedResult = loadDailyResult(dateKey());
    if (savedResult && savedResult.hintsUsed !== nextHints) {
      try {
        localStorage.setItem(
          "replacle:daily-result:" + dateKey(),
          JSON.stringify({ ...savedResult, hintsUsed: nextHints } satisfies DailyResult)
        );
      } catch {
        // Ignore unavailable storage.
      }
    }
    const raw = localStorage.getItem(RUN_KEY);
    if (raw) {
      try {
        const saved = JSON.parse(raw) as SavedDailyRun;
        saved.hintsUsed = nextHints;
        localStorage.setItem(RUN_KEY, JSON.stringify(saved));
      } catch {
        // Ignore malformed saves.
      }
    }
  }, [status, puzzle, history, answerPool, play, hintsUsed]);

  /** Replays today's puzzle from the start; the streak stays as recorded. */
  const replay = useCallback(() => {
    if (!puzzle) return;
    const fresh = { date: dateKey(), history: [puzzle.start], hintsUsed: 0 } satisfies SavedDailyRun;
    try {
      localStorage.setItem(RUN_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore unavailable storage.
    }
    setHistory([puzzle.start]);
    setHintsUsed(0);
    setLastRewind(null);
    setStatus("playing");
    setError(null);
  }, [puzzle]);

  return {
    status,
    puzzle,
    dayNumber: puzzle?.dayNumber ?? dayNumber(),
    history,
    error,
    hintsUsed,
    lastRewind,
    streak: activeStreak(streak, dateKey()),
    result,
    play,
    hint,
    replay,
    clearError: () => setError(null),
  };
}
