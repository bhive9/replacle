import { NextResponse } from "next/server";
import { restartGame } from "@/lib/remote-db";
import { startingWords } from "@/lib/remote-words";

export async function POST(_req: Request, { params }: { params: Promise<{ gameId: string }> }) {
  try {
    const { gameId } = await params;
    const game = await restartGame(gameId, startingWords);
    if (!game) return NextResponse.json({ error: copy.gameNotFound }, { status: 404 });
    return NextResponse.json({ game });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : copy.restartFailed }, { status: 400 });
  }
}

// Response copy for this route: every string the client can surface.
const copy = {
  gameNotFound: "Game not found",
  restartFailed: "Failed to restart game",
} as const;