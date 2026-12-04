import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Versus, word ladders against a friend",
  description:
    "Race a friend up the same word ladder. Change one letter per turn, make a real word every step, and reach the goal first.",
  alternates: { canonical: "/game/remote" },
};

export default function RemoteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
