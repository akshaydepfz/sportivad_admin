import { NextRequest, NextResponse } from "next/server";
import { fetchAdminBookingsList } from "@/lib/bookings/admin-bookings";
import type { BookingTab } from "@/lib/bookings-data";

const tabs: BookingTab[] = ["All", "Upcoming", "Checked In", "Completed", "Cancelled"];

function parseTab(raw: string | null): BookingTab {
  if (raw && tabs.includes(raw as BookingTab)) {
    return raw as BookingTab;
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

    const result = await fetchAdminBookingsList({
      tab,
      q,
      limit: Number.isFinite(limit) ? limit : 50,
      offset: Number.isFinite(offset) ? offset : 0,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load bookings";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}