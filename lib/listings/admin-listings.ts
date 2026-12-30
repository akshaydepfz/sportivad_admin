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