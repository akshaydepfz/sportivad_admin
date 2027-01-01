import {
  mapBackendPartner,
  mapPartnerDetail,
  mapPartnerStats,
  mapTabCounts,
  partnerTabToApiStatus,
} from "@/lib/partners/map-from-api";
import type { Partner, PartnerTab } from "@/lib/partners-data";
import type { PartnerDetail } from "@/lib/partner-detail-data";
import type {
  BackendPartner,
  BackendPartnerListPayload,
} from "@/lib/sportivad/api-types";
import { getAccessTokenFromCookies } from "@/lib/auth/session.server";
import {
  isSportivadApiConfigured,
  SportivadApiErrorResponse,
  sportivadBearerFetch,
} from "@/lib/sportivad/server-client";
import { partnerStats, partnerTabCounts, partners } from "@/lib/partners-data";

export type AdminPartnersListResult = {
  partners: Partner[];
  total: number;
  tabCounts: Record<PartnerTab, number>;
  stats: typeof partnerStats;
  source: "api" | "mock";
};

async function adminAccessToken(): Promise<string | null> {
  if (!isSportivadApiConfigured()) {
    return null;
  }
  return getAccessTokenFromCookies();
}

export async function fetchAdminPartnersList(options: {
  tab?: PartnerTab;
  q?: string;
  limit?: number;
  offset?: number;
}): Promise<AdminPartnersListResult> {
  const token = await adminAccessToken();
  if (!token) {
    return {
      partners,
      total: partners.length,
      tabCounts: partnerTabCounts,
      stats: partnerStats,
      source: "mock",
    };
  }

  const data = await sportivadBearerFetch<BackendPartnerListPayload>("/admin/partners", token, {
    searchParams: {
      status: partnerTabToApiStatus(options.tab ?? "All"),
      q: options.q,
      limit: options.limit ?? 50,
      offset: options.offset ?? 0,
    },
  });

  return {
    partners: data.partners.map(mapBackendPartner),
    total: data.total,
    tabCounts: mapTabCounts(data.counts),
    stats: mapPartnerStats(data.counts),
    source: "api",
  };
}

export type AdminPartnerDetailResult = {
  detail: PartnerDetail;
  source: "api" | "mock";
};

export async function fetchAdminPartnerDetail(
  partnerId: string
): Promise<AdminPartnerDetailResult | null> {
  const token = await adminAccessToken();
  if (!token) {
    const { getPartnerDetail } = await import("@/lib/partner-detail-data");
    const detail = getPartnerDetail(partnerId);
    return detail ? { detail, source: "mock" } : null;
  }

  try {
    const row = await sportivadBearerFetch<BackendPartner>(
      `/admin/partners/${encodeURIComponent(partnerId)}`,
      token
    );
    return { detail: mapPartnerDetail(row), source: "api" };
  } catch (e) {
    if (e instanceof SportivadApiErrorResponse && e.status === 404) {
      return null;
    }
    throw e;
  }
}

export async function suspendAdminPartner(
  partnerId: string,
  options?: { reason?: string }
): Promise<BackendPartner> {
  const token = await adminAccessToken();
  if (!token) {
    throw new Error("Sign in and configure SPORTIVAD_API_BASE_URL to suspend partners.");
  }
  return sportivadBearerFetch<BackendPartner>(
    `/admin/partners/${encodeURIComponent(partnerId)}/suspend`,
    token,
    {
      method: "POST",
      body: options?.reason?.trim() ? { reason: options.reason.trim() } : {},
    }
  );
}

export async function reactivateAdminPartner(partnerId: string): Promise<BackendPartner> {
  const token = await adminAccessToken();
  if (!token) {
    throw new Error("Sign in and configure SPORTIVAD_API_BASE_URL to reactivate partners.");
  }
  return sportivadBearerFetch<BackendPartner>(
    `/admin/partners/${encodeURIComponent(partnerId)}/reactivate`,
    token,
    { method: "POST", body: {} }
  );
}