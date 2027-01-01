import {
  mapBackendListing,
  mapListingStats,
  mapListingTabCounts,
  mapListingTypeCounts,
  listingTabToApiStatus,
  listingTypeTabToApiKind,
} from "@/lib/listings/map-from-api";
import {
  listingStats,
  listingTabCounts,
  listingTypeCounts,
  listings,
  type Listing,
  type ListingTab,
  type ListingTypeTab,
} from "@/lib/listings-data";
import type { ListingDetail } from "@/lib/listing-detail-data";
import { getListingDetail } from "@/lib/listing-detail-data";
import { mapBackendListingDetail } from "@/lib/listings/map-detail-from-api";
import type { BackendListing, BackendListingListPayload, BackendPartner } from "@/lib/sportivad/api-types";
import { getAccessTokenFromCookies } from "@/lib/auth/session.server";
import {
  isSportivadApiConfigured,
  SportivadApiErrorResponse,
  sportivadBearerFetch,
} from "@/lib/sportivad/server-client";

export type AdminListingsListResult = {
  listings: Listing[];
  total: number;
  tabCounts: Record<ListingTab, number>;
  typeCounts: Record<ListingTypeTab, number>;
  stats: typeof listingStats;
  source: "api" | "mock";
};

async function adminAccessToken(): Promise<string | null> {
  if (!isSportivadApiConfigured()) {
    return null;
  }
  return getAccessTokenFromCookies();
}

export async function fetchAdminListingsList(options: {
  tab?: ListingTab;
  type?: ListingTypeTab;
  q?: string;
  limit?: number;
  offset?: number;
}): Promise<AdminListingsListResult> {
  const token = await adminAccessToken();
  if (!token) {
    return {
      listings,
      total: listings.length,
      tabCounts: listingTabCounts,
      typeCounts: listingTypeCounts,
      stats: listingStats,
      source: "mock",
    };
  }

  let data: BackendListingListPayload;
  try {
    data = await sportivadBearerFetch<BackendListingListPayload>("/admin/listings", token, {
      searchParams: {
        status: listingTabToApiStatus(options.tab ?? "All"),
        kind: listingTypeTabToApiKind(options.type ?? "All"),
        q: options.q,
        limit: options.limit ?? 50,
        offset: options.offset ?? 0,
      },
    });
  } catch (e) {
    if (e instanceof SportivadApiErrorResponse && e.status === 404) {
      throw new Error(
        "Listings API is not on the server yet. Deploy the latest sportivad_backend (GET /admin/listings) and try again."
      );
    }
    throw e;
  }

  return {
    listings: data.listings.map(mapBackendListing),
    total: data.total,
    tabCounts: mapListingTabCounts(data.counts),
    typeCounts: mapListingTypeCounts(data.counts),
    stats: mapListingStats(data.counts),
    source: "api",
  };
}

export type AdminListingDetailResult = {
  detail: ListingDetail;
  source: "api" | "mock";
};

export async function fetchAdminListingDetail(
  listingId: string
): Promise<AdminListingDetailResult | null> {
  const token = await adminAccessToken();
  if (!token) {
    const detail = getListingDetail(listingId);
    return detail ? { detail, source: "mock" } : null;
  }

  let row: BackendListing;
  try {
    row = await sportivadBearerFetch<BackendListing>(
      `/admin/listings/${encodeURIComponent(listingId)}`,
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
    detail: mapBackendListingDetail(row, partner),
    source: "api",
  };
}

async function partnerForListing(
  token: string,
  partnerId: string
): Promise<BackendPartner | null> {
  try {
    return await sportivadBearerFetch<BackendPartner>(
      `/admin/partners/${encodeURIComponent(partnerId)}`,
      token
    );
  } catch {
    return null;
  }
}

async function moderationListingFetch(
  listingId: string,
  pathSuffix: string,
  body?: Record<string, string>
): Promise<AdminListingDetailResult> {
  const token = await adminAccessToken();
  if (!token) {
    throw new Error("Sign in and configure SPORTIVAD_API_BASE_URL to moderate listings.");
  }
  const row = await sportivadBearerFetch<BackendListing>(
    `/admin/listings/${encodeURIComponent(listingId)}${pathSuffix}`,
    token,
    { method: "POST", body: body ?? {} }
  );
  const partner = await partnerForListing(token, row.partnerId);
  return { detail: mapBackendListingDetail(row, partner), source: "api" };
}

export async function approveAdminListing(
  listingId: string
): Promise<AdminListingDetailResult> {
  return moderationListingFetch(listingId, "/approve");
}

export async function rejectAdminListing(
  listingId: string,
  reason: string
): Promise<AdminListingDetailResult> {
  return moderationListingFetch(listingId, "/reject", { reason: reason.trim() });
}

export async function requestChangesAdminListing(
  listingId: string,
  message: string
): Promise<AdminListingDetailResult> {
  return moderationListingFetch(listingId, "/request-changes", { message: message.trim() });
}