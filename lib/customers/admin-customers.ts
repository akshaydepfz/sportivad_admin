import {
  mapBackendCustomer,
  mapCustomerStats,
  mapCustomerTabCounts,
  customerTabToApiStatus,
} from "@/lib/customers/map-from-api";
import { mapBackendCustomerDetail } from "@/lib/customers/map-detail-from-api";
import type { CustomerDetail } from "@/lib/customer-detail-data";
import { getCustomerDetail } from "@/lib/customer-detail-data";
import {
  customers,
  customerStats,
  customerTabCounts,
  type Customer,
  type CustomerTab,
} from "@/lib/customers-data";
import type {
  BackendCustomerDetail,
  BackendCustomerListPayload,
  BackendUser,
} from "@/lib/sportivad/api-types";
import { getAccessTokenFromCookies } from "@/lib/auth/session.server";
import {
  isSportivadApiConfigured,
  SportivadApiErrorResponse,
  sportivadBearerFetch,
} from "@/lib/sportivad/server-client";

export type AdminCustomersListResult = {
  customers: Customer[];
  total: number;
  tabCounts: Record<CustomerTab, number>;
  stats: typeof customerStats;
  source: "api" | "mock";
};

async function adminAccessToken(): Promise<string | null> {
  if (!isSportivadApiConfigured()) {
    return null;
  }
  return getAccessTokenFromCookies();
}

export async function fetchAdminCustomersList(options: {
  tab?: CustomerTab;
  q?: string;
  limit?: number;
  offset?: number;
}): Promise<AdminCustomersListResult> {
  const token = await adminAccessToken();
  if (!token) {
    return {
      customers,
      total: customers.length,
      tabCounts: customerTabCounts,
      stats: customerStats,
      source: "mock",
    };
  }

  let data: BackendCustomerListPayload;
  try {
    data = await sportivadBearerFetch<BackendCustomerListPayload>("/admin/customers", token, {
      searchParams: {
        status: customerTabToApiStatus(options.tab ?? "All"),
        q: options.q,
        limit: options.limit ?? 50,
        offset: options.offset ?? 0,
      },
    });
  } catch (e) {
    if (e instanceof SportivadApiErrorResponse && e.status === 404) {
      throw new Error(
        "Customers API is not on the server yet. Deploy the latest sportivad_backend (GET /admin/customers) and try again."
      );
    }
    throw e;
  }

  return {
    customers: data.customers.map(mapBackendCustomer),
    total: data.total,
    tabCounts: mapCustomerTabCounts(data.counts),
    stats: mapCustomerStats(data.counts),
    source: "api",
  };
}

export type AdminCustomerDetailResult = {
  detail: CustomerDetail;
  source: "api" | "mock";
};

export async function fetchAdminCustomerDetail(
  customerId: string
): Promise<AdminCustomerDetailResult | null> {
  const token = await adminAccessToken();
  if (!token) {
    const detail = getCustomerDetail(customerId);
    return detail ? { detail, source: "mock" } : null;
  }

  let row: BackendCustomerDetail;
  try {
    row = await sportivadBearerFetch<BackendCustomerDetail>(
      `/admin/customers/${encodeURIComponent(customerId)}`,
      token
    );
  } catch (e) {
    if (e instanceof SportivadApiErrorResponse && e.status === 404) {
      return null;
    }
    throw e;
  }

  return {
    detail: mapBackendCustomerDetail(row),
    source: "api",
  };
}

export async function suspendAdminCustomer(
  customerId: string,
  options?: { reason?: string }
): Promise<BackendUser> {
  const token = await adminAccessToken();
  if (!token) {
    throw new Error("Sign in and configure SPORTIVAD_API_BASE_URL to suspend customers.");
  }
  return sportivadBearerFetch<BackendUser>(
    `/admin/customers/${encodeURIComponent(customerId)}/suspend`,
    token,
    {
      method: "POST",
      body: options?.reason?.trim() ? { reason: options.reason.trim() } : {},
    }
  );
}

export async function reactivateAdminCustomer(customerId: string): Promise<BackendUser> {
  const token = await adminAccessToken();
  if (!token) {
    throw new Error("Sign in and configure SPORTIVAD_API_BASE_URL to reactivate customers.");
  }
  return sportivadBearerFetch<BackendUser>(
    `/admin/customers/${encodeURIComponent(customerId)}/reactivate`,
    token,
    { method: "POST", body: {} }
  );
}