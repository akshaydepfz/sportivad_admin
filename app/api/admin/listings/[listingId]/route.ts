import { NextResponse } from "next/server";
import { fetchAdminListingDetail } from "@/lib/listings/admin-listings";

export async function GET(
  _request: Request,
  context: { params: Promise<{ listingId: string }> }
) {
  try {
    const { listingId } = await context.params;
    const result = await fetchAdminListingDetail(listingId);
    if (!result) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load listing";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}