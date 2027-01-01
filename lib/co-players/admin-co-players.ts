import {
  mapBackendCoplayerMatch,
  mapCoplayerStats,
  mapMatchTabCounts,
  matchTabToApiStatus,
} from "@/lib/co-players/map-from-api";
import { mapBackendCoplayerMatchDetail } from "@/lib/co-players/map-detail-from-api";
import type { CoPlayerMatchDetail } from "@/lib/co-player-match-detail-data";
import { getCoPlayerMatchDetail } from "@/lib/co-player-match-detail-data";
import {
  coPlayerMatches,
  coPlayerStats,
  reportedMatchQueue,
  type CoPlayerMatch,
  type MatchTab,
  type ReportedMatch,
} from "@/lib/co-players-data";
import type {
  BackendCoplayerListPayload,
  BackendCoplayerMatchDetail,
} from "@/lib/sportivad/api-types";
import { getAccessTokenFromCookies } from "@/lib/auth/session.server";
import {
  isSportivadApiConfigured,
  SportivadApiErrorResponse,
  sportivadBearerFetch,
} from "@/lib/sportivad/server-client";

export type AdminCoplayersListResult = {
  matches: CoPlayerMatch[];
  total: number;
  tabCounts: Record<MatchTab, number>;
  stats: typeof coPlayerStats;
  reportedQueue: ReportedMatch[];
  source: "api" | "mock";
};

async function adminAccessToken(): Promise<string | null> {
  if (!isSportivadApiConfigured()) {
    return null;
  }
  return getAccessTokenFromCookies();
}

export async function fetchAdminCoplayersList(options: {
  tab?: MatchTab;
  q?: string;
  limit?: number;
  offset?: number;
}): Promise<AdminCoplayersListResult> {
  const token = await adminAccessToken();
  if (!token) {
    const tabCounts = {
      all: coPlayerMatches.length,
      Open: coPlayerMatches.filter((m) => m.status === "Open").length,
      Full: coPlayerMatches.filter((m) => m.status === "Full").length,
      Upcoming: coPlayerMatches.filter((m) => m.status === "Upcoming").length,
      Completed: coPlayerMatches.filter((m) => m.status === "Completed").length,
      Cancelled: coPlayerMatches.filter((m) => m.status === "Cancelled").length,
      Reported: coPlayerMatches.filter((m) => m.status === "Reported").length,
    } satisfies Record<MatchTab, number>;

    return {
      matches: coPlayerMatches,
      total: coPlayerMatches.length,
      tabCounts,
      stats: coPlayerStats,
      reportedQueue: reportedMatchQueue,
      source: "mock",
    };
  }

  let data: BackendCoplayerListPayload;
  try {
    data = await sportivadBearerFetch<BackendCoplayerListPayload>("/admin/coplayer-matches", token, {
      searchParams: {
        status: matchTabToApiStatus(options.tab ?? "all"),
        q: options.q,
        limit: options.limit ?? 50,
        offset: options.offset ?? 0,
      },
    });
  } catch (e) {
    if (e instanceof SportivadApiErrorResponse && e.status === 404) {
      throw new Error(
        "Co-players API is not on the server yet. Deploy the latest sportivad_backend (GET /admin/coplayer-matches) and try again."
      );
    }
    throw e;
  }

  return {
    matches: data.matches.map(mapBackendCoplayerMatch),
    total: data.total,
    tabCounts: mapMatchTabCounts(data.counts),
    stats: mapCoplayerStats(data.counts),
    reportedQueue: [],
    source: "api",
  };
}

export type AdminCoplayerDetailResult = {
  detail: CoPlayerMatchDetail;
  source: "api" | "mock";
};

export async function fetchAdminCoplayerDetail(
  matchId: string
): Promise<AdminCoplayerDetailResult | null> {
  const token = await adminAccessToken();
  if (!token) {
    const detail = getCoPlayerMatchDetail(matchId);
    return detail ? { detail, source: "mock" } : null;
  }

  let row: BackendCoplayerMatchDetail;
  try {
    row = await sportivadBearerFetch<BackendCoplayerMatchDetail>(
      `/admin/coplayer-matches/${encodeURIComponent(matchId)}`,
      token
    );
  } catch (e) {
    if (e instanceof SportivadApiErrorResponse && e.status === 404) {
      return null;
    }
    throw e;
  }

  return {
    detail: mapBackendCoplayerMatchDetail(row),
    source: "api",
  };
}

export async function hideAdminCoplayerMatch(
  matchId: string,
  options: { reason: string; note?: string }
): Promise<void> {
  const token = await adminAccessToken();
  if (!token) {
    throw new Error("Sign in and configure SPORTIVAD_API_BASE_URL to hide matches.");
  }
  await sportivadBearerFetch(`/admin/coplayer-matches/${encodeURIComponent(matchId)}/hide`, token, {
    method: "POST",
    body: { reason: options.reason, note: options.note?.trim() || undefined },
  });
}

export async function restoreAdminCoplayerMatch(matchId: string): Promise<void> {
  const token = await adminAccessToken();
  if (!token) {
    throw new Error("Sign in and configure SPORTIVAD_API_BASE_URL to restore matches.");
  }
  await sportivadBearerFetch(
    `/admin/coplayer-matches/${encodeURIComponent(matchId)}/restore`,
    token,
    { method: "POST", body: {} }
  );
}

export async function cancelAdminCoplayerMatch(
  matchId: string,
  options: { reason: string; note?: string }
): Promise<void> {
  const token = await adminAccessToken();
  if (!token) {
    throw new Error("Sign in and configure SPORTIVAD_API_BASE_URL to cancel matches.");
  }
  await sportivadBearerFetch(
    `/admin/coplayer-matches/${encodeURIComponent(matchId)}/cancel`,
    token,
    {
      method: "POST",
      body: { reason: options.reason, note: options.note?.trim() || undefined },
    }
  );
}