import { NextRequest, NextResponse } from "next/server";
import { fetchAdminPartnersList } from "@/lib/partners/admin-partners";
import type { PartnerTab } from "@/lib/partners-data";

const tabs: PartnerTab[] = [
  "All",
  "Under Review",
  "Approved",
  "Rejected",
  "Suspended",
];

function parseTab(raw: string | null): PartnerTab {
  if (raw && tabs.includes(raw as PartnerTab)) {
    return raw as PartnerTab;
  }
  return "All";
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const tab = parseTab(searchParams.get("tab"));
    const q = searchParams.get("q") ?? undefined;
    const limit = Number(searchParams.get("limit") ?? "50");
    const offset = Number(searchParams.get("offset") ?? "0");

    const result = await fetchAdminPartnersList({
      tab,
      q,
      limit: Number.isFinite(limit) ? limit : 50,
      offset: Number.isFinite(offset) ? offset : 0,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load partners";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}