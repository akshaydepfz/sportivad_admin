import "server-only";

import type { BackendAdminLoginPayload, BackendSuperAdmin } from "@/lib/sportivad/api-types";
import {
  SportivadApiErrorResponse,
  sportivadBearerFetch,
  sportivadPublicFetch,
} from "@/lib/sportivad/server-client";

export async function fetchAdminSession(accessToken: string): Promise<BackendSuperAdmin> {
  return sportivadBearerFetch<BackendSuperAdmin>("/admin/auth/session", accessToken);
}

export async function loginAdminWithPassword(
  email: string,
  password: string
): Promise<BackendAdminLoginPayload> {
  return sportivadPublicFetch<BackendAdminLoginPayload>("/admin/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export function mapAuthError(error: unknown): string {
  if (error instanceof SportivadApiErrorResponse) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Sign in failed";
}