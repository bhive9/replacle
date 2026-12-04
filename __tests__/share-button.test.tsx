import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import SoloWinScreen from "@/components/game/SoloWinScreen";
import GameOverScreen from "@/components/game/GameOverScreen";

const writeText = jest.fn().mockResolvedValue(undefined);

beforeAll(() => {
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
});

beforeEach(() => {
  writeText.mockClear();
});

const LADDER = ["cool", "pool", "poop"];

describe("share result button", () => {
  it("appears on a solo win that has a ladder and copies the share text", async () => {
    render(
      <SoloWinScreen moves={2} par={2} target="poop" onPlayAgain={() => {}} history={LADDER} />
    );
    fireEvent.click(screen.getByRole("button", { name: /share result/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(writeText.mock.calls[0][0]).toContain("COOL to POOP in 2 moves (par 2)");
    expect(await screen.findByText(/copied/i)).toBeInTheDocument();
  });

  it("does not appear on a solo win without a ladder", () => {
    render(<SoloWinScreen moves={2} par={2} target="poop" onPlayAgain={() => {}} />);
    expect(screen.queryByRole("button", { name: /share result/i })).not.toBeInTheDocument();
  });

  it("appears on a versus game over and names the winner", async () => {
    render(
      <GameOverScreen
        winnerName="Ada"
        loserName="Ben"
        reason={null}
        totalWords={3}
        onPlayAgain={() => {}}
        history={LADDER}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /share result/i }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(writeText.mock.calls[0][0]).toContain("Ada beat Ben over 3 words");
  });
});
