import {
  activeStreak,
  dateKey,
  dayNumber,
  getDailyPuzzle,
  loadDailyResult,
  previousDayKey,
} from "@/lib/daily";
import { shortestPathLength } from "@/lib/solo-game";
import { buildDailyShareText } from "@/lib/share-result";
import { SITE_URL } from "@/lib/site";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// The real four-letter dictionary: daily determinism must hold on the data
// the browser actually loads, not a fixture.
const dictionary = new Set(
  readFileSync(join(process.cwd(), "public/data/dictionary-4.txt"), "utf8")
    .split("\n")
    .filter(Boolean)
);

// Puzzle ends must come from the common-words pool, exactly like the page does.
const common = new Set(
  readFileSync(join(process.cwd(), "public/data/common-words.txt"), "utf8")
    .split("\n")
    .filter(Boolean)
);

describe("dayNumber", () => {
  it("numbers days from the daily epoch", () => {
    expect(dayNumber(new Date("2026-12-01T12:00:00Z"))).toBe(1);
    expect(dayNumber(new Date("2026-12-02T00:00:00Z"))).toBe(2);
  });

  it("is UTC-stable: the same instant seen from either side of midnight local lands on one day", () => {
    // 23:00 UTC and 01:00 UTC the next day are different days; 23:00 UTC is
    // the same day whether read from Tokyo or Los Angeles.
    expect(dayNumber(new Date("2026-12-01T23:00:00Z"))).toBe(
      dayNumber(new Date("2026-12-01T00:30:00Z"))
    );
    expect(dayNumber(new Date("2026-12-02T01:00:00Z"))).toBe(
      dayNumber(new Date("2026-12-01T23:00:00Z")) + 1
    );
  });
});

describe("getDailyPuzzle", () => {
  it("gives every player the identical puzzle on a given day", () => {
    const now = new Date("2026-12-08T09:00:00Z");
    const a = getDailyPuzzle(common, now);
    const b = getDailyPuzzle(common, new Date("2026-12-08T21:00:00Z"));
    expect(a).toEqual(b);
  });

  it("moves on to a different puzzle the next day", () => {
    const monday = getDailyPuzzle(common, new Date("2026-12-08T12:00:00Z"));
    const tuesday = getDailyPuzzle(common, new Date("2026-12-09T12:00:00Z"));
    expect(monday.dayNumber + 1).toBe(tuesday.dayNumber);
    expect(`${monday.start}${monday.target}`).not.toBe(`${tuesday.start}${tuesday.target}`);
  });

  it("produces a solvable puzzle with par inside the daily band", () => {
    const puzzle = getDailyPuzzle(common, new Date("2026-12-08T12:00:00Z"));
    expect(puzzle.par).toBeGreaterThanOrEqual(4);
    expect(puzzle.par).toBeLessThanOrEqual(6);
    expect(dictionary.has(puzzle.start)).toBe(true);
    expect(dictionary.has(puzzle.target)).toBe(true);
    expect(puzzle.start).not.toBe(puzzle.target);
    expect(common.has(puzzle.start)).toBe(true);
    expect(common.has(puzzle.target)).toBe(true);
    // Par itself is measured over the common pool, not the full dictionary:
    // it must be a ladder a player can actually walk with everyday words.
    expect(shortestPathLength(puzzle.start, puzzle.target, common)).toBe(puzzle.par);
  });

  it("never picks an obscure word as a puzzle end", () => {
    const obsureCases = ["moxa", "tele", "dele", "pele", "zoon", "abri", "adit"];
    for (const word of obsureCases) {
      expect(common.has(word)).toBe(false);
      expect(dictionary.has(word)).toBe(true);
    }
  });
});

describe("streaks", () => {
  const streak = { count: 4, lastCompleted: "2026-12-08" };

  it("extends when yesterday was completed", () => {
    expect(activeStreak(streak, "2026-12-09")).toBe(4);
    expect(activeStreak(streak, "2026-12-08")).toBe(4);
  });

  it("breaks after a missed day", () => {
    expect(activeStreak(streak, "2026-12-11")).toBe(0);
  });

  it("knows yesterday's key across month boundaries", () => {
    expect(previousDayKey("2026-12-01")).toBe("2026-11-30");
  });
});

describe("buildDailyShareText", () => {
  it("leads with the daily number and includes streak when on one", () => {
    const text = buildDailyShareText({
      dayNumber: 12,
      history: ["cool", "pool", "poop"],
      par: 2,
      streak: 3,
    });
    const lines = text.split("\n");
    expect(lines[0]).toBe("Replacle Daily #12");
    expect(lines[1]).toBe("COOL to POOP in 2 moves (par 2), \u{1F525} 3-day streak");
    expect(lines[lines.length - 1]).toBe(SITE_URL);
  });

  it("leaves the streak out on day one and marks hints", () => {
    const text = buildDailyShareText({
      dayNumber: 12,
      history: ["cool", "poop"],
      par: 5,
      hintsUsed: 1,
      streak: 1,
    });
    expect(text.split("\n")[1]).toBe("COOL to POOP in 1 moves (par 5), with help");
    expect(text).not.toContain("\u{1F525}");
  });
});

describe("loadDailyResult", () => {
  it("accepts a well-formed result for today", () => {
    localStorage.setItem(
      "replacle:daily-result:2026-12-08",
      JSON.stringify({ date: "2026-12-08", start: "coin", history: ["coin", "mine", "mime"], par: 2, hintsUsed: 0 })
    );
    const result = loadDailyResult("2026-12-08");
    expect(result?.start).toBe("coin");
    expect(result?.history).toEqual(["coin", "mine", "mime"]);
  });

  it("rejects records that predate the current puzzle (stale pools) or are malformed", () => {
    localStorage.setItem(
      "replacle:daily-result:2026-12-08",
      JSON.stringify({ date: "2026-12-08", history: ["zoom", "zoon", "moxa"], par: 5, hintsUsed: 5 })
    );
    expect(loadDailyResult("2026-12-08")).toBeNull();

    localStorage.setItem(
      "replacle:daily-result:2026-12-08",
      JSON.stringify({ date: "2026-12-08", start: "coin", history: ["zoom", "moxa"], par: 5, hintsUsed: 5 })
    );
    expect(loadDailyResult("2026-12-08")).toBeNull();
  });
});

describe("dateKey", () => {
  it("uses the UTC calendar date", () => {
    expect(dateKey(new Date("2026-12-08T23:30:00Z"))).toBe("2026-12-08");
  });
});
