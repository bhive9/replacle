import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

describe("HomePage", () => {
  it("renders a heading", () => {
    render(<HomePage />);
    const heading = screen.getByRole("heading", { name: /replacle/i });
    expect(heading).toBeInTheDocument();
  });

  it("links to Letter Hop", () => {
    render(<HomePage />);
    expect(screen.getByRole("link", { name: /letter hop/i })).toHaveAttribute("href", "/game/letter-hop");
  });

  it("groups the modes under player-count labels", () => {
    render(<HomePage />);
    expect(screen.getByText(/single player/i)).toBeInTheDocument();
    expect(screen.getByText(/two players/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /letter hop/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /pass and play/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /play remote/i })).toBeInTheDocument();
  });

  it("links to the local setup and remote lobby", () => {
    render(<HomePage />);
    expect(screen.getByRole("link", { name: /pass and play/i })).toHaveAttribute("href", "/game/local/join");
    expect(screen.getByRole("link", { name: /play remote/i })).toHaveAttribute("href", "/game/remote");
  });
});