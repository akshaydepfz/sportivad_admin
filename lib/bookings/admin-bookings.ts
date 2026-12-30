import {
  mapBackendBooking,
  mapBookingStats,
  mapBookingTabCounts,
  bookingTabToApiStatus,
} from "@/lib/bookings/map-from-api";
import {
  bookings,
  bookingStats,
  bookingTabCounts,
  type Booking,
  type BookingTab,
} from "@/lib/bookings-data";
import type { BackendBookingListPayload } from "@/lib/sportivad/api-types";
import { getAccessTokenFromCookies } from "@/lib/auth/session.server";
import {
  isSportivadApiConfigured,
  SportivadApiErrorResponse,
  sportivadBearerFetch,
} from "@/lib/sportivad/server-client";

export type AdminBookingsListResult = {
  bookings: Booking[];
  total: number;
  tabCounts: Record<BookingTab, number>;
  stats: typeof bookingStats;
  source: "api" | "mock";
};

async function adminAccessToken(): Promise<string | null> {
  if (!isSportivadApiConfigured()) {
    return null;
  }
  return getAccessTokenFromCookies();
}

export async function fetchAdminBookingsList(options: {
  tab?: BookingTab;
  q?: string;
  limit?: number;
  offset?: number;
}): Promise<AdminBookingsListResult> {
  const token = await adminAccessToken();
  if (!token) {
    return {
      bookings,
      total: bookings.length,
      tabCounts: bookingTabCounts,
      stats: bookingStats,
      source: "mock",
    };
  }

  let data: BackendBookingListPayload;
  try {
    data = await sportivadBearerFetch<BackendBookingListPayload>("/admin/bookings", token, {
      searchParams: {
        status: bookingTabToApiStatus(options.tab ?? "All"),
        q: options.q,
        limit: options.limit ?? 50,
        offset: options.offset ?? 0,
      },
    });
  } catch (e) {
    if (e instanceof SportivadApiErrorResponse && e.status === 404) {
      throw new Error(
        "Bookings API is not on the server yet. Deploy the latest sportivad_backend (GET /admin/bookings) and try again."
      );
    }
    throw e;
  }

  return {
    bookings: data.bookings.map(mapBackendBooking),
    total: data.total,
    tabCounts: mapBookingTabCounts(data.counts),
    stats: mapBookingStats(data.counts),
    source: "api",
  };
}