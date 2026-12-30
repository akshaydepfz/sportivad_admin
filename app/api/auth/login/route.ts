import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin } from "@/lib/auth/login";
import { setAdminSessionCookie } from "@/lib/auth/session.server";
import { isSportivadApiConfigured } from "@/lib/sportivad/server-client";

function sessionCookieSecure(request: NextRequest): boolean {
  if (process.env.ADMIN_SESSION_COOKIE_SECURE === "true") {
    return true;
  }
  if (process.env.ADMIN_SESSION_COOKIE_SECURE === "false") {
    return false;
  }
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() === "https";
  }
  return request.nextUrl.protocol === "https:";
}

export async function POST(request: NextRequest) {
  if (!isSportivadApiConfigured()) {
    return NextResponse.json(
      {
        error:
          "Admin API is not configured. Set SPORTIVAD_API_BASE_URL (e.g. in .env.local) and restart the dev server.",
      },
      { status: 503 }
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const email =
    typeof body === "object" && body !== null && "email" in body
      ? String((body as { email: unknown }).email ?? "")
      : "";
  const password =
    typeof body === "object" && body !== null && "password" in body
      ? String((body as { password: unknown }).password ?? "")
      : "";
  const remember =
    typeof body === "object" &&
    body !== null &&
    "remember" in body &&
    Boolean((body as { remember: unknown }).remember);

  const result = await authenticateAdmin(email, password);
  if (!result.ok) {
    return NextResponse.json({ error: result.message }, { status: 401 });
  }

  await setAdminSessionCookie(result.accessToken, remember, {
    secure: sessionCookieSecure(request),
  });

  return NextResponse.json({
    admin: {
      id: result.admin.id,
      email: result.admin.email,
      fullName: result.admin.fullName,
    },
  });
}