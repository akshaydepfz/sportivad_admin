import { NextResponse } from "next/server";
import { approveAdminListing } from "@/lib/listings/admin-listings";
import { SportivadApiErrorResponse } from "@/lib/sportivad/server-client";

export async function POST(
  _request: Request,
  context: { params: Promise<{ listingId: string }> }
) {
  try {
    const { listingId } = await context.params;
    const result = await approveAdminListing(listingId);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof SportivadApiErrorResponse) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to approve listing";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}