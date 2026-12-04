import { NextResponse } from "next/server";
import { getRemoteGame } from "@/lib/remote-db";

export async function GET(_req: Request, { params }: { params: Promise<{ gameId: string }> }) {
  try {
    const { gameId } = await params;
    const game = await getRemoteGame(gameId);
    if (!game) return NextResponse.json({ error: copy.gameNotFound }, { status: 404 });
    return NextResponse.json({ game }, { headers: { "Cache-Control": "no-store" } });
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : copy.loadFailed }, { status: 500 });
  }
}

// Response copy for this route: every string the client can surface.
const copy = {
  gameNotFound: "Game not found",
  loadFailed: "Failed to load game",
} as const;