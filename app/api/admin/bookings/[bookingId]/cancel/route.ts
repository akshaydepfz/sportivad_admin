import { NextResponse } from "next/server";
import { cancelAdminBooking } from "@/lib/bookings/admin-bookings";
import { SportivadApiErrorResponse } from "@/lib/sportivad/server-client";

export async function POST(
  request: Request,
  context: { params: Promise<{ bookingId: string }> }
) {
  try {
    const { bookingId } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { reason?: string };
    const result = await cancelAdminBooking(bookingId, body.reason ?? "");
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof SportivadApiErrorResponse) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to cancel booking";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}