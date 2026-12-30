import "server-only";

import { fetchAdminSession, loginAdminWithPassword, mapAuthError } from "@/lib/auth/admin-api";
import type { BackendSuperAdmin } from "@/lib/sportivad/api-types";

export type LoginResult =
  | { ok: true; admin: BackendSuperAdmin; accessToken: string; expiresIn: number }
  | { ok: false; message: string };

const JWT_TTL_SECONDS = 60 * 60 * 24;

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<LoginResult> {
  const trimmedEmail = email.trim();
  const trimmedPassword = password.trim();
  if (!trimmedEmail || !trimmedPassword) {
    return { ok: false, message: "Email and password are required" };
  }

  try {
    const payload = await loginAdminWithPassword(trimmedEmail, trimmedPassword);
    return {
      ok: true,
      admin: payload.admin,
      accessToken: payload.token,
      expiresIn: JWT_TTL_SECONDS,
    };
  } catch (error) {
    return { ok: false, message: mapAuthError(error) };
  }
}

/** Optional server-side session refresh (validates JWT with the API). */
export async function resolveAdminFromToken(
  accessToken: string
): Promise<BackendSuperAdmin | null> {
  try {
    return await fetchAdminSession(accessToken);
  } catch {
    return null;
  }
}