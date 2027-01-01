import { NextResponse } from "next/server";
import { cancelAdminCoplayerMatch } from "@/lib/co-players/admin-co-players";
import { SportivadApiErrorResponse } from "@/lib/sportivad/server-client";

export async function POST(
  request: Request,
  context: { params: Promise<{ matchId: string }> }
) {
  try {
    const { matchId } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { reason?: string; note?: string };
    if (!body.reason?.trim()) {
      return NextResponse.json({ error: "Reason is required" }, { status: 400 });
    }
    await cancelAdminCoplayerMatch(matchId, { reason: body.reason.trim(), note: body.note });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof SportivadApiErrorResponse) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to cancel match";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}