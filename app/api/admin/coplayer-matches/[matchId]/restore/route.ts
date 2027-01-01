import { NextResponse } from "next/server";
import { restoreAdminCoplayerMatch } from "@/lib/co-players/admin-co-players";
import { SportivadApiErrorResponse } from "@/lib/sportivad/server-client";

export async function POST(
  _request: Request,
  context: { params: Promise<{ matchId: string }> }
) {
  try {
    const { matchId } = await context.params;
    await restoreAdminCoplayerMatch(matchId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof SportivadApiErrorResponse) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to restore match";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}