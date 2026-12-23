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
import {
  isSportivadApiConfigured,
  SportivadApiErrorResponse,
  sportivadAdminFetch,
} from "@/lib/sportivad/server-client";
import { partnerStats, partnerTabCounts, partners } from "@/lib/partners-data";

export type AdminPartnersListResult = {
  partners: Partner[];
  total: number;
  tabCounts: Record<PartnerTab, number>;
  stats: typeof partnerStats;
  source: "api" | "mock";
};

export async function fetchAdminPartnersList(options: {
  tab?: PartnerTab;
  q?: string;
  limit?: number;
  offset?: number;
}): Promise<AdminPartnersListResult> {
  if (!isSportivadApiConfigured()) {
    return {
      partners,
      total: partners.length,
      tabCounts: partnerTabCounts,
      stats: partnerStats,
      source: "mock",
    };
  }

  const data = await sportivadAdminFetch<BackendPartnerListPayload>("/admin/partners", {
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
  if (!isSportivadApiConfigured()) {
    const { getPartnerDetail } = await import("@/lib/partner-detail-data");
    const detail = getPartnerDetail(partnerId);
    return detail ? { detail, source: "mock" } : null;
  }

  try {
    const row = await sportivadAdminFetch<BackendPartner>(
      `/admin/partners/${encodeURIComponent(partnerId)}`
    );
    return { detail: mapPartnerDetail(row), source: "api" };
  } catch (e) {
    if (e instanceof SportivadApiErrorResponse && e.status === 404) {
      return null;
    }
    throw e;
  }
}