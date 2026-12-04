import type { Metadata } from "next";

// Display copy for this layout: browser-tab title and search-engine description.
const copy = {
  title: "Versus, word ladders against a friend",
  description:
    "Race a friend up the same word ladder. Change one letter per turn, make a real word every step, and reach the goal first.",
} as const;

export const metadata: Metadata = {
  title: copy.title,
  description: copy.description,
  alternates: { canonical: "/game/remote" },
};

export default function RemoteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
