import { NextRequest, NextResponse } from "next/server";
import { submitMove } from "@/lib/remote-db";
import { dictionary } from "@/lib/remote-words";

export async function POST(req: NextRequest, { params }: { params: Promise<{ gameId: string }> }) {
  try {
    const { gameId } = await params;
    const { player, word } = await req.json();
    if ((player !== 1 && player !== 2) || typeof word !== "string") {
      return NextResponse.json({ error: copy.missingPlayerOrWord }, { status: 400 });
    }
    const game = await submitMove(gameId, player, word, dictionary);
    if (!game) return NextResponse.json({ error: copy.gameNotFound }, { status: 404 });
    return NextResponse.json({ game });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : copy.moveFailed }, { status: 400 });
  }
}

// Response copy for this route: every string the client can surface.
const copy = {
  missingPlayerOrWord: "A player and word are required",
  gameNotFound: "Game not found",
  moveFailed: "Failed to submit move",
} as const;