import { NextResponse } from "next/server";
import { fetchAdminBookingDetail } from "@/lib/bookings/admin-bookings";

export async function GET(
  _request: Request,
  context: { params: Promise<{ bookingId: string }> }
) {
  try {
    const { bookingId } = await context.params;
    const result = await fetchAdminBookingDetail(bookingId);
    if (!result) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load booking";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}