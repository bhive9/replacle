import { isOneLetterDifferent } from "@/lib/game-logic";

export interface SoloPuzzle {
  /** The word the player starts from. */
  start: string;
  /** The word the player must reach; the game is won the moment it is played. */
  target: string;
  /** Length of the shortest possible ladder the score to beat. */
  par: number;
}

export type SoloDifficulty = "easy" | "medium" | "hard";

/** Par ranges per difficulty: the shortest ladder a puzzle may demand. */
export const PAR_BANDS: Record<SoloDifficulty, [number, number]> = {
  easy: [2, 3],
  medium: [4, 5],
  hard: [6, 8],
};

const ALPHABET = "abcdefghijklmnopqrstuvwxyz";

/** Fewest one-letter hops between two words, as an explicit word path. */
export function shortestPath(
  start: string,
  target: string,
  dictionary: Set<string>
): string[] | null {
  if (start === target) return [start];
  const visited = new Set([start]);
  const queue: Array<{ word: string; path: string[] }> = [{ word: start, path: [start] }];

  while (queue.length > 0) {
    const { word, path } = queue.shift()!;
    for (let i = 0; i < word.length; i++) {
      for (const letter of ALPHABET) {
        if (letter === word[i]) continue;
        const candidate = word.slice(0, i) + letter + word.slice(i + 1);
        if (!dictionary.has(candidate) || visited.has(candidate)) continue;
        const nextPath = [...path, candidate];
        if (candidate === target) return nextPath;
        visited.add(candidate);
        queue.push({ word: candidate, path: nextPath });
      }
    }
  }
  return null;
}

/**
 * Fewest one-letter hops from start to target over the dictionary,
 * or null when no ladder exists. Plain breadth-first search: the
 * four-letter dictionary is small enough (~4k words) to search whole.
 */
export function shortestPathLength(
  start: string,
  target: string,
  dictionary: Set<string>
): number | null {
  if (start === target) return 0;
  const visited = new Set([start]);
  let frontier = [start];
  let depth = 0;

  while (frontier.length > 0) {
    depth++;
    const next: string[] = [];
    for (const word of frontier) {
      for (let i = 0; i < word.length; i++) {
        for (const letter of ALPHABET) {
          if (letter === word[i]) continue;
          const candidate = word.slice(0, i) + letter + word.slice(i + 1);
          if (!dictionary.has(candidate) || visited.has(candidate)) continue;
          if (candidate === target) return depth;
          visited.add(candidate);
          next.push(candidate);
        }
      }
    }
    frontier = next;
  }
  return null;
}

/**
 * Builds a puzzle by growing a BFS tree from a random target word and picking
 * the start from a random depth band, so every puzzle is provably solvable and
 * `par` is the optimal ladder length. The search runs entirely over the
 * common-words pool, so par is a ladder a player can plausibly find, never a
 * shortcut through obscure vocabulary.
 */
export function generateSoloPuzzle(
  answerPool: Set<string>,
  rng: () => number = Math.random,
  minPar = 4,
  maxPar = 6
): SoloPuzzle {
  const words = [...answerPool];
  const pick = <T,>(items: T[]): T => items[Math.floor(rng() * items.length)];

  for (let attempt = 0; attempt < 20; attempt++) {
    const target = pick(words);
    // Bucket every reachable word by its exact distance from the target.
    const byDepth = new Map<number, string[]>();
    const visited = new Set([target]);
    let frontier = [target];
    let depth = 0;

    while (frontier.length > 0 && depth < maxPar) {
      depth++;
      const next: string[] = [];
      for (const word of frontier) {
        for (let i = 0; i < word.length; i++) {
          for (const letter of ALPHABET) {
            if (letter === word[i]) continue;
            const candidate = word.slice(0, i) + letter + word.slice(i + 1);
            if (!answerPool.has(candidate) || visited.has(candidate)) continue;
            visited.add(candidate);
            next.push(candidate);
            const bucket = byDepth.get(depth) ?? [];
            bucket.push(candidate);
            byDepth.set(depth, bucket);
          }
        }
      }
      frontier = next;
    }

    const depths = [...byDepth.keys()].filter((d) => d >= minPar && d <= maxPar);
    if (depths.length === 0) continue;
    const par = pick(depths);
    return { start: pick(byDepth.get(par)!), target, par };
  }
  // Practically unreachable for a real dictionary; kept for exhaustiveness.
  throw new Error("Could not generate a solo puzzle");
}

export type SoloMoveResult =
  | { accepted: true; won: boolean; /** Index in history the player rewound to (revisited word). */ rewindTo?: number }
  | { accepted: false; error: string };

/**
 * Word rules for the solo ladder: one-letter steps, and replaying a word the
 * history already contains rewinds the ladder back to that rung.
 */
export function validateSoloMove(
  history: string[],
  target: string,
  word: string,
  dictionary: Set<string>
): SoloMoveResult {
  const w = word.trim().toLowerCase();
  if (w.length !== 4) return { accepted: false, error: copy.tooShort };
  const seenAt = history.indexOf(w);
  if (seenAt !== -1) return { accepted: true, won: false, rewindTo: seenAt };
  if (!dictionary.has(w)) return { accepted: false, error: copy.notInDictionary };
  if (!isOneLetterDifferent(history[history.length - 1], w)) {
    return { accepted: false, error: copy.mustChangeOneLetter };
  }
  return { accepted: true, won: w === target };
}

// Display copy for this module: every string shown to the player.
const copy = {
  tooShort: "Word must be 4 letters long",
  notInDictionary: "That's not in my dictionary",
  mustChangeOneLetter: "Must change exactly one letter",
} as const;