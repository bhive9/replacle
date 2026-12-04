import type { Metadata } from "next";

// Invite links carry private, unguessable game state; they should never
// appear in search results.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function RemoteJoinLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
