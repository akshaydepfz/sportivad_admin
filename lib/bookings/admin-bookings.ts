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
import type { BookingDetail } from "@/lib/booking-detail-data";
import { getBookingDetail } from "@/lib/booking-detail-data";
import { mapBackendBookingDetail } from "@/lib/bookings/map-detail-from-api";
import type {
  BackendBooking,
  BackendBookingListPayload,
  BackendPartner,
} from "@/lib/sportivad/api-types";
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

export type AdminBookingDetailResult = {
  detail: BookingDetail;
  source: "api" | "mock";
};

export async function fetchAdminBookingDetail(
  bookingId: string
): Promise<AdminBookingDetailResult | null> {
  const token = await adminAccessToken();
  if (!token) {
    const detail = getBookingDetail(bookingId);
    return detail ? { detail, source: "mock" } : null;
  }

  let row: BackendBooking;
  try {
    row = await sportivadBearerFetch<BackendBooking>(
      `/admin/bookings/${encodeURIComponent(bookingId)}`,
      token
    );
  } catch (e) {
    if (e instanceof SportivadApiErrorResponse && e.status === 404) {
      return null;
    }
    throw e;
  }

  let partner: BackendPartner | null = null;
  try {
    partner = await sportivadBearerFetch<BackendPartner>(
      `/admin/partners/${encodeURIComponent(row.partnerId)}`,
      token
    );
  } catch {
    partner = null;
  }

  return {
    detail: mapBackendBookingDetail(row, partner),
    source: "api",
  };
}

async function moderationBookingDetail(
  bookingId: string,
  pathSuffix: string,
  body?: Record<string, string>
): Promise<AdminBookingDetailResult> {
  const token = await adminAccessToken();
  if (!token) {
    throw new Error("Sign in and configure SPORTIVAD_API_BASE_URL to cancel bookings.");
  }
  const row = await sportivadBearerFetch<BackendBooking>(
    `/admin/bookings/${encodeURIComponent(bookingId)}${pathSuffix}`,
    token,
    { method: "POST", body: body ?? {} }
  );
  let partner: BackendPartner | null = null;
  try {
    partner = await sportivadBearerFetch<BackendPartner>(
      `/admin/partners/${encodeURIComponent(row.partnerId)}`,
      token
    );
  } catch {
    partner = null;
  }
  return { detail: mapBackendBookingDetail(row, partner), source: "api" };
}

export async function cancelAdminBooking(
  bookingId: string,
  reason: string
): Promise<AdminBookingDetailResult> {
  return moderationBookingDetail(bookingId, "/cancel", { reason: reason.trim() });
}