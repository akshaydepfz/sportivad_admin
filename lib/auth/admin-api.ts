import "server-only";

import type { BackendSuperAdmin, BackendAdminLoginPayload } from "@/lib/sportivad/api-types";
import {
  SportivadApiErrorResponse,
  sportivadAdminFetch,
  sportivadBearerFetch,
} from "@/lib/sportivad/server-client";

export async function fetchAdminSession(accessToken: string): Promise<BackendSuperAdmin> {
  return sportivadBearerFetch<BackendSuperAdmin>("/admin/auth/session", accessToken);
}

export async function loginAdminWithDevPassword(
  email: string,
  password: string
): Promise<BackendAdminLoginPayload> {
  return sportivadAdminFetch<BackendAdminLoginPayload>("/admin/auth/login", {
    method: "POST",
    body: { email, password },
    skipAdminKey: true,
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