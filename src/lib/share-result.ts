import { changedLetterIndex } from "@/lib/letter-diff";
import { SITE_URL } from "@/lib/site";

/** One emoji square per letter: the changed letter highlights, the rest stay dark. */
const CHANGED = "\u{1F7E8}"; // yellow
const SAME = "\u2B1B"; // black

interface LadderShareInput {
  /** Full ladder from start to finish, start word included. */
  history: string[];
}

/** The grid lines: one per step, showing where the letter changed. */
function ladderGrid(history: string[]): string[] {
  const lines: string[] = [];
  for (let i = 1; i < history.length; i += 1) {
    const previous = history[i - 1];
    const word = history[i];
    const changed = changedLetterIndex(previous, word);
    const squares = word
      .split("")
      .map((_, index) => (index === changed ? CHANGED : SAME))
      .join("");
    lines.push(`${squares} ${word.toUpperCase()}`);
  }
  return lines;
}

export function buildSoloShareText({
  history,
  par,
  hintsUsed = 0,
}: LadderShareInput & { par: number; hintsUsed?: number }): string {
  const moves = Math.max(history.length - 1, 0);
  const start = history[0] ?? "";
  const target = history[history.length - 1] ?? "";
  const headline = hintsUsed
    ? copy.soloHeadlineWithHelp(start, target, moves, par)
    : copy.soloHeadline(start, target, moves, par);
  return [copy.soloTitle, headline, ...ladderGrid(history), SITE_URL].join("\n");
}

export function buildVersusShareText({
  history,
  winnerName,
  loserName,
}: LadderShareInput & { winnerName: string; loserName: string }): string {
  const words = Math.max(history.length, 0);
  return [
    copy.versusTitle,
    copy.versusResult(winnerName, loserName, words),
    ...ladderGrid(history),
    SITE_URL,
  ].join("\n");
}

export function buildDailyShareText({
  dayNumber,
  history,
  par,
  hintsUsed = 0,
  streak = 0,
}: LadderShareInput & {
  dayNumber: number;
  par: number;
  hintsUsed?: number;
  streak?: number;
}): string {
  const moves = Math.max(history.length - 1, 0);
  const start = history[0] ?? "";
  const target = history[history.length - 1] ?? "";
  const summary = [
    copy.dailySummary(start, target, moves, par),
    hintsUsed ? copy.dailyWithHelp : null,
    streak >= 2 ? copy.dailyStreak(streak) : null,
  ]
    .filter(Boolean)
    .join(", ");
  return [
    copy.dailyTitle(dayNumber),
    summary,
    ...ladderGrid(history),
    SITE_URL,
  ].join("\n");
}

// Display copy for this module: every string the player sees in a shared result.
const copy = {
  soloTitle: "Replacle",
  soloHeadline: (start: string, target: string, moves: number, par: number) =>
    `${start.toUpperCase()} to ${target.toUpperCase()} in ${moves} moves (par ${par})`,
  soloHeadlineWithHelp: (start: string, target: string, moves: number, par: number) =>
    `${start.toUpperCase()} to ${target.toUpperCase()} in ${moves} moves (par ${par}, with help)`,
  versusTitle: "Replacle versus",
  versusResult: (winnerName: string, loserName: string, words: number) =>
    `${winnerName} beat ${loserName} over ${words} words`,
  dailyTitle: (dayNumber: number) => `Replacle Daily #${dayNumber}`,
  dailySummary: (start: string, target: string, moves: number, par: number) =>
    `${start.toUpperCase()} to ${target.toUpperCase()} in ${moves} moves (par ${par})`,
  dailyWithHelp: "with help",
  dailyStreak: (streak: number) => `\u{1F525} ${streak}-day streak`,
} as const;