import "server-only";

import type { SportivadApiError, SportivadDataEnvelope } from "@/lib/sportivad/api-types";

export class SportivadApiErrorResponse extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "SportivadApiErrorResponse";
    this.status = status;
    this.code = code;
  }
}

function getSportivadConfig() {
  const baseUrl = process.env.SPORTIVAD_API_BASE_URL?.replace(/\/$/, "") ?? "";
  const adminKey = process.env.SPORTIVAD_ADMIN_API_KEY ?? "";
  return { baseUrl, adminKey };
}

export function isSportivadApiConfigured(): boolean {
  const { baseUrl, adminKey } = getSportivadConfig();
  return Boolean(baseUrl && adminKey);
}

type FetchOptions = {
  method?: string;
  searchParams?: Record<string, string | number | undefined>;
  body?: unknown;
};

export async function sportivadAdminFetch<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const { baseUrl, adminKey } = getSportivadConfig();
  if (!baseUrl || !adminKey) {
    throw new Error(
      "Sportivad API is not configured. Set SPORTIVAD_API_BASE_URL and SPORTIVAD_ADMIN_API_KEY."
    );
  }

  const url = new URL(path.startsWith("/") ? path : `/${path}`, baseUrl);
  if (options.searchParams) {
    for (const [key, value] of Object.entries(options.searchParams)) {
      if (value === undefined || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  const res = await fetch(url, {
    method: options.method ?? "GET",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Admin-Key": adminKey,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const errBody = parsed as SportivadApiError | null;
    const code = errBody?.error?.code ?? "HTTP_ERROR";
    const message = errBody?.error?.message ?? res.statusText ?? "Request failed";
    throw new SportivadApiErrorResponse(res.status, code, message);
  }

  if (parsed && typeof parsed === "object" && parsed !== null && "data" in parsed) {
    return (parsed as SportivadDataEnvelope<T>).data;
  }
  return parsed as T;
}