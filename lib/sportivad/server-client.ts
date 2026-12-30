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

function getBaseUrl(): string {
  return process.env.SPORTIVAD_API_BASE_URL?.replace(/\/$/, "") ?? "";
}

export function isSportivadApiConfigured(): boolean {
  return Boolean(getBaseUrl());
}

type FetchOptions = {
  method?: string;
  searchParams?: Record<string, string | number | undefined>;
  body?: unknown;
};

export function getSportivadApiBaseUrl(): string {
  return getBaseUrl();
}

async function sportivadFetch<T>(
  path: string,
  options: FetchOptions,
  bearerToken?: string
): Promise<T> {
  const baseUrl = getBaseUrl();
  if (!baseUrl) {
    throw new Error("Sportivad API is not configured. Set SPORTIVAD_API_BASE_URL.");
  }

  const url = new URL(path.startsWith("/") ? path : `/${path}`, baseUrl);
  if (options.searchParams) {
    for (const [key, value] of Object.entries(options.searchParams)) {
      if (value === undefined || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  const res = await fetch(url, {
    method: options.method ?? "GET",
    headers,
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

/** Unauthenticated routes (admin login). */
export async function sportivadPublicFetch<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  return sportivadFetch<T>(path, options);
}

/** Routes that require a super-admin JWT from POST /admin/auth/login. */
export async function sportivadBearerFetch<T>(
  path: string,
  accessToken: string,
  options: FetchOptions = {}
): Promise<T> {
  return sportivadFetch<T>(path, options, accessToken);
}