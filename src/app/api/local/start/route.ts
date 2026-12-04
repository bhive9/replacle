import { NextRequest, NextResponse } from "next/server";
import { createLocalGame } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { player1Name, player2Name } = await req.json();

    if (!player1Name || !player2Name) {
      return NextResponse.json({ error: copy.missingPlayerNames }, { status: 400 });
    }

    const game = await createLocalGame(player1Name, player2Name);

    return NextResponse.json({ gameId: game.id });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : copy.startFailed },
      { status: 500 }
    );
  }
}

// Response copy for this route: every string the client can surface.
const copy = {
  missingPlayerNames: "player1Name and player2Name required",
  startFailed: "Failed to start game",
} as const;