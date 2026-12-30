import { NextRequest, NextResponse } from "next/server";
import { fetchAdminCoplayersList } from "@/lib/co-players/admin-co-players";
import type { MatchTab } from "@/lib/co-players-data";

const tabs: MatchTab[] = [
  "all",
  "Open",
  "Full",
  "Upcoming",
  "Completed",
  "Cancelled",
  "Reported",
];

function parseTab(raw: string | null): MatchTab {
  if (raw && tabs.includes(raw as MatchTab)) {
    return raw as MatchTab;
  }
  return "all";
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const tab = parseTab(searchParams.get("tab"));
    const q = searchParams.get("q") ?? undefined;
    const limit = Number(searchParams.get("limit") ?? "50");
    const offset = Number(searchParams.get("offset") ?? "0");

    const result = await fetchAdminCoplayersList({
      tab,
      q,
      limit: Number.isFinite(limit) ? limit : 50,
      offset: Number.isFinite(offset) ? offset : 0,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load co-player matches";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}