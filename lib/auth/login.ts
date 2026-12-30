import "server-only";

import { fetchAdminSession, loginAdminWithDevPassword, mapAuthError } from "@/lib/auth/admin-api";
import { signInWithFirebasePassword } from "@/lib/auth/firebase-sign-in";
import type { BackendSuperAdmin } from "@/lib/sportivad/api-types";

export type LoginResult =
  | { ok: true; admin: BackendSuperAdmin; accessToken: string; expiresIn: number }
  | { ok: false; message: string };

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
    if (process.env.FIREBASE_WEB_API_KEY?.trim()) {
      const firebase = await signInWithFirebasePassword(trimmedEmail, trimmedPassword);
      const admin = await fetchAdminSession(firebase.idToken);
      const expiresIn = Number(firebase.expiresIn);
      return {
        ok: true,
        admin,
        accessToken: firebase.idToken,
        expiresIn: Number.isFinite(expiresIn) ? expiresIn : 3600,
      };
    }

    const payload = await loginAdminWithDevPassword(trimmedEmail, trimmedPassword);
    return {
      ok: true,
      admin: payload.admin,
      accessToken: payload.accessToken,
      expiresIn: payload.expiresIn,
    };
  } catch (error) {
    return { ok: false, message: mapAuthError(error) };
  }
}