import { NextResponse } from "next/server";
import { requestChangesAdminListing } from "@/lib/listings/admin-listings";
import { SportivadApiErrorResponse } from "@/lib/sportivad/server-client";

export async function POST(
  request: Request,
  context: { params: Promise<{ listingId: string }> }
) {
  try {
    const { listingId } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { message?: string };
    const result = await requestChangesAdminListing(listingId, body.message ?? "");
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof SportivadApiErrorResponse) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message =
      error instanceof Error ? error.message : "Failed to request listing changes";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}