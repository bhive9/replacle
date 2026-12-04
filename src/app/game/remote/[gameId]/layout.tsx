import type { Metadata } from "next";

// Game rooms hold private, unguessable state shared through invite links;
// they should never appear in search results.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function RemoteRoomLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
