import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The daily word ladder",
  description:
    "One word ladder puzzle a day, the same for everyone. Change one letter at a time, beat par, and keep your streak going.",
  alternates: { canonical: "/game/daily" },
};

export default function DailyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
