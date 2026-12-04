import { NextRequest, NextResponse } from "next/server";
import { getLocalGame, saveLocalGame } from "@/lib/db";
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ gameId: string }> }
) {
  try {
    const { gameId } = await params;
    const game = await getLocalGame(gameId);

    if (!game) {
      return NextResponse.json(
        { error: copy.gameNotFound },
        { status: 404 }
      );
    }

    return NextResponse.json({ game });
  } catch (err: unknown) {
    console.error("getLocalGame error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : copy.loadFailed },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ gameId: string }> }
) {
  try {
    await params;
    const gameState = await req.json();

    if (typeof gameState?.id !== "string" || !gameState.id) {
      return NextResponse.json(
        { error: copy.missingStateId },
        { status: 400 }
      );
    }

    await saveLocalGame(gameState);

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : copy.saveFailed },
      { status: 500 }
    );
  }
}

// Response copy for this route: every string the client can surface.
const copy = {
  gameNotFound: "Game not found",
  loadFailed: "Failed to load game",
  missingStateId: "Game state must include an id",
  saveFailed: "Failed to save game",
} as const;