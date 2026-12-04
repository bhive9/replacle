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
    ? `${start.toUpperCase()} to ${target.toUpperCase()} in ${moves} moves (par ${par}, with help)`
    : `${start.toUpperCase()} to ${target.toUpperCase()} in ${moves} moves (par ${par})`;
  return ["Replacle", headline, ...ladderGrid(history), SITE_URL].join("\n");
}

export function buildVersusShareText({
  history,
  winnerName,
  loserName,
}: LadderShareInput & { winnerName: string; loserName: string }): string {
  const words = Math.max(history.length, 0);
  return [
    "Replacle versus",
    `${winnerName} beat ${loserName} over ${words} words`,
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
    `${start.toUpperCase()} to ${target.toUpperCase()} in ${moves} moves (par ${par})`,
    hintsUsed ? "with help" : null,
    streak >= 2 ? `\u{1F525} ${streak}-day streak` : null,
  ]
    .filter(Boolean)
    .join(", ");
  return [
    `Replacle Daily #${dayNumber}`,
    summary,
    ...ladderGrid(history),
    SITE_URL,
  ].join("\n");
}
