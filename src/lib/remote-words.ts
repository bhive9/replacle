import { readFileSync } from "fs";
import { join } from "path";

const readWords = (file: string) => readFileSync(join(process.cwd(), "public/data", file), "utf8")
  .split("\n").map((word) => word.trim().toLowerCase()).filter((word) => word.length === 4);

// Race-style games only ever pick a start word, so it must be one every
// player recognises; moves are still validated against the full dictionary.
export const startingWords = readWords("common-words.txt");
export const dictionary = new Set(readWords("dictionary.txt"));
