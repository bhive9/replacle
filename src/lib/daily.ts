import { SoloPuzzle, generateSoloPuzzle } from "@/lib/solo-game";
/**
 * The daily ladder: one puzzle per day, the same for every player, with a
 * streak for consecutive completions. Everything is deterministic and stored
 * on-device — no accounts, no server state.
 */

/** Daily #1 falls on this date (UTC). Puzzles are numbered from here. */
const EPOCH_UTC = Date.UTC(2026, 11, 1); // 2026-12-01

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days since the daily epoch, UTC — the timezone ladder players share. */
export function dayNumber(now: Date = new Date()): number {
  return Math.floor((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - EPOCH_UTC) / DAY_MS) + 1;
}

/** The storage key for a given day's records: "2025-12-03". */
export function dateKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

function shiftKey(key: string, days: number): string {
  const t = Date.parse(`${key}T00:00:00Z`) + days * DAY_MS;
  return new Date(t).toISOString().slice(0, 10);
}

/** Small deterministic PRNG so a given day always builds the same puzzle. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface DailyPuzzle extends SoloPuzzle {
  /** 1-based daily puzzle number, stable for everyone. */
  dayNumber: number;
}

/**
 * The puzzle of the day. Seeded from the day number, so every player who
 * loads the same word data gets the identical ladder. Generation, par and
 * hints all run over the common-words pool, so the daily never demands an
 * obscure goal or an obscure shortcut. Par sits in the medium band: a real
 * puzzle, solvable in a coffee break.
 */
export function getDailyPuzzle(answerPool: Set<string>, now: Date = new Date()): DailyPuzzle {
  const day = dayNumber(now);
  const rng = mulberry32(day * 0x9e3779b9);
  const puzzle = generateSoloPuzzle(answerPool, rng, 4, 6);
  return { ...puzzle, dayNumber: day };
}

/** Yesterday's key, computed from a date key. */
export function previousDayKey(key: string): string {
  return shiftKey(key, -1);
}

const STREAK_KEY = "replacle:daily-streak";

export interface DailyStreak {
  /** Consecutive days completed, ending today or yesterday. */
  count: number;
  /** Last day recorded as completed, "YYYY-MM-DD". */
  lastCompleted: string;
}

export function loadStreak(): DailyStreak {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (!raw) return { count: 0, lastCompleted: "" };
    const saved = JSON.parse(raw) as DailyStreak;
    if (typeof saved?.count !== "number" || typeof saved?.lastCompleted !== "string") {
      return { count: 0, lastCompleted: "" };
    }
    return saved;
  } catch {
    return { count: 0, lastCompleted: "" };
  }
}

/**
 * Records today's completion once and returns the streak it leaves behind.
 * Safe to call again after a replay: the same day never counts twice.
 */
export function recordDailyWin(today: string, streak: DailyStreak = loadStreak()): DailyStreak {
  if (streak.lastCompleted === today) return streak;
  const next: DailyStreak = {
    count: streak.lastCompleted === previousDayKey(today) ? streak.count + 1 : 1,
    lastCompleted: today,
  };
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(next));
  } catch {
    // Storage may be unavailable (private mode); the streak just won't persist.
  }
  return next;
}

/** Daily streaks break the day after their last completion. */
export function activeStreak(streak: DailyStreak, today: string): number {
  if (streak.lastCompleted === today || streak.lastCompleted === previousDayKey(today)) {
    return streak.count;
  }
  return 0;
}

const RESULT_PREFIX = "replacle:daily-result:";

export interface DailyResult {
  /** The date key this result belongs to. */
  date: string;
  /** The start word of the puzzle this run solved; guards stale records. */
  start: string;
  history: string[];
  par: number;
  hintsUsed: number;
}

export function loadDailyResult(date: string): DailyResult | null {
  try {
    const raw = localStorage.getItem(RESULT_PREFIX + date);
    if (!raw) return null;
    const saved = JSON.parse(raw) as DailyResult;
    if (
      saved?.date !== date ||
      typeof saved?.start !== "string" ||
      !Array.isArray(saved.history) ||
      saved.history.length < 2 ||
      saved.history[0] !== saved.start
    ) {
      return null;
    }
    return saved;
  } catch {
    return null;
  }
}

/** The first result of the day stands; replays do not overwrite it. */
export function saveDailyResult(result: DailyResult): void {
  try {
    if (loadDailyResult(result.date)) return;
    localStorage.setItem(RESULT_PREFIX + result.date, JSON.stringify(result));
  } catch {
    // Storage may be unavailable; the win screen just won't survive a reload.
  }
}
