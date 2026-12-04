import type { Metadata } from "next";

// Display copy for this layout: browser-tab title and search-engine description.
const copy = {
  title: "The daily word ladder",
  description:
    "One word ladder puzzle a day, the same for everyone. Change one letter at a time, beat par, and keep your streak going.",
} as const;

export const metadata: Metadata = {
  title: copy.title,
  description: copy.description,
  alternates: { canonical: "/game/daily" },
};

export default function DailyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
