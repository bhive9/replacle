import { render, screen } from "@testing-library/react";
import LadderGoal from "@/components/game/LadderGoal";
import HistoryList from "@/components/game/HistoryList";

describe("LadderGoal", () => {
  it("names the start and target words on one line", () => {
    render(<LadderGoal start="cold" target="warm" par={4} />);
    const region = screen.getByRole("region", { name: /puzzle from cold to warm, par 4/i });
    expect(region).toHaveTextContent(/can you go from cold to warm\?/i);
    expect(screen.getByText("COLD")).toBeInTheDocument();
    expect(screen.getByText("WARM")).toBeInTheDocument();
  });
});

describe("HistoryList header action", () => {
  it("renders an action node at the end of the history header when given", () => {
    render(
      <HistoryList history={["cold"]} headerAction={<button>Reset</button>} />
    );
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
  });
});
