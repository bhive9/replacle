import { NextResponse } from "next/server";
import { createRemoteGame } from "@/lib/remote-db";

export async function POST() {
  try {
    const game = await createRemoteGame();
    return NextResponse.json({ gameId: game.id });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : copy.createFailed }, { status: 500 });
  }
}

// Response copy for this route: every string the client can surface.
const copy = {
  createFailed: "Failed to create game",
} as const;