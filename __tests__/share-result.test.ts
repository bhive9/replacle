import { buildSoloShareText, buildVersusShareText } from "@/lib/share-result";
import { SITE_URL } from "@/lib/site";

describe("share result text", () => {
  it("builds a solo share with one grid line per move and the changed letter highlighted", () => {
    const text = buildSoloShareText({
      history: ["cool", "pool", "poop"],
      par: 2,
    });
    const lines = text.split("\n");
    expect(lines[0]).toBe("Replacle");
    expect(lines[1]).toBe("COOL to POOP in 2 moves (par 2)");
    // first letter changed cool -> pool
    expect(lines[2]).toBe("\u{1F7E8}\u2B1B\u2B1B\u2B1B POOL");
    // last letter changed pool -> poop
    expect(lines[3]).toBe("\u2B1B\u2B1B\u2B1B\u{1F7E8} POOP");
    expect(lines[4]).toBe(SITE_URL);
  });

  it("marks hints used in the headline", () => {
    const text = buildSoloShareText({
      history: ["cold", "cord", "card"],
      par: 2,
      hintsUsed: 1,
    });
    expect(text.split("\n")[1]).toBe("COLD to CARD in 2 moves (par 2, with help)");
  });

  it("builds a versus share naming the winner and the ladder length", () => {
    const text = buildVersusShareText({
      history: ["warm", "ward", "word"],
      winnerName: "Ada",
      loserName: "Ben",
    });
    const lines = text.split("\n");
    expect(lines[0]).toBe("Replacle versus");
    expect(lines[1]).toBe("Ada beat Ben over 3 words");
    // fourth letter changed warm -> ward
    expect(lines[2]).toBe("\u2B1B\u2B1B\u2B1B\u{1F7E8} WARD");
    // second letter changed ward -> word
    expect(lines[3]).toBe("\u2B1B\u{1F7E8}\u2B1B\u2B1B WORD");
    expect(lines[4]).toBe(SITE_URL);
  });
});
