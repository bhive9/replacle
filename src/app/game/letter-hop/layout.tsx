import type { Metadata } from "next";

// Display copy for this layout: browser-tab title and search-engine description.
const copy = {
  title: "Letter Hop, the daily word ladder",
  description:
    "Climb from the start word to the goal one letter at a time. Every step must be a real four-letter word, and par tells you the shortest possible ladder.",
} as const;

export const metadata: Metadata = {
  title: copy.title,
  description: copy.description,
  alternates: { canonical: "/game/letter-hop" },
};

export default function LetterHopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
