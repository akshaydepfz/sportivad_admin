import { NextRequest, NextResponse } from "next/server";
import { fetchAdminCoplayerDetail } from "@/lib/co-players/admin-co-players";

type RouteContext = { params: Promise<{ matchId: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { matchId } = await context.params;
    const result = await fetchAdminCoplayerDetail(matchId);
    if (!result) {
      return NextResponse.json({ error: "Match not found" }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load match";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}