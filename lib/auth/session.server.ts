import "server-only";

import { cookies } from "next/headers";
import {
  ADMIN_SESSION_COOKIE,
  SESSION_REMEMBER_TTL_SECONDS,
  SESSION_TTL_SECONDS,
} from "@/lib/auth/constants";
import { fetchAdminSession } from "@/lib/auth/admin-api";
import { isAccessTokenExpired } from "@/lib/auth/jwt";
import type { BackendSuperAdmin } from "@/lib/sportivad/api-types";

export async function getAccessTokenFromCookies(): Promise<string | null> {
  const jar = await cookies();
  const value = jar.get(ADMIN_SESSION_COOKIE)?.value?.trim();
  return value || null;
}

export async function getAdminSession(): Promise<BackendSuperAdmin | null> {
  const token = await getAccessTokenFromCookies();
  if (!token || isAccessTokenExpired(token)) {
    return null;
  }
  try {
    return await fetchAdminSession(token);
  } catch {
    return null;
  }
}

export async function setAdminSessionCookie(
  accessToken: string,
  remember: boolean,
  options?: { secure?: boolean }
): Promise<void> {
  const jar = await cookies();
  const secure =
    options?.secure ??
    (process.env.ADMIN_SESSION_COOKIE_SECURE === "true" ||
      (process.env.ADMIN_SESSION_COOKIE_SECURE !== "false" &&
        process.env.NODE_ENV === "production"));
  jar.set(ADMIN_SESSION_COOKIE, accessToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: remember ? SESSION_REMEMBER_TTL_SECONDS : SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(ADMIN_SESSION_COOKIE);
}