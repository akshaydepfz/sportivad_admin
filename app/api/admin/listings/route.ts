import { NextRequest, NextResponse } from "next/server";
import { fetchAdminListingsList } from "@/lib/listings/admin-listings";
import type { ListingTab, ListingTypeTab } from "@/lib/listings-data";

const tabs: ListingTab[] = [
  "All",
  "Under Review",
  "Published",
  "Draft",
  "Rejected",
  "Hidden",
  "Archived",
];

const types: ListingTypeTab[] = ["All", "Venue", "Event", "Adventure"];

function parseTab(raw: string | null): ListingTab {
  if (raw && tabs.includes(raw as ListingTab)) {
    return raw as ListingTab;
  }
  return "All";
}

function parseType(raw: string | null): ListingTypeTab {
  if (raw && types.includes(raw as ListingTypeTab)) {
    return raw as ListingTypeTab;
  }
  return "All";
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const tab = parseTab(searchParams.get("tab"));
    const type = parseType(searchParams.get("type"));
    const q = searchParams.get("q") ?? undefined;
    const limit = Number(searchParams.get("limit") ?? "50");
    const offset = Number(searchParams.get("offset") ?? "0");

    const result = await fetchAdminListingsList({
      tab,
      type,
      q,
      limit: Number.isFinite(limit) ? limit : 50,
      offset: Number.isFinite(offset) ? offset : 0,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load listings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}