import { NextRequest, NextResponse } from "next/server";
import { setPlayerName } from "@/lib/remote-db";

export async function POST(req: NextRequest, { params }: { params: Promise<{ gameId: string }> }) {
  try {
    const { gameId } = await params;
    const { player, name } = await req.json();
    if ((player !== 1 && player !== 2) || typeof name !== "string" || !name.trim() || name.trim().length > 40) {
      return NextResponse.json({ error: copy.missingPlayerOrName }, { status: 400 });
    }
    const game = await setPlayerName(gameId, player, name.trim());
    if (!game) return NextResponse.json({ error: copy.gameNotFound }, { status: 404 });
    return NextResponse.json({ game });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : copy.nameFailed }, { status: 400 });
  }
}

// Response copy for this route: every string the client can surface.
const copy = {
  missingPlayerOrName: "A player and name (up to 40 characters) are required",
  gameNotFound: "Game not found",
  nameFailed: "Failed to set name",
} as const;