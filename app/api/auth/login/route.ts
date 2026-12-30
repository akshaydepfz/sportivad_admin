import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin } from "@/lib/auth/login";
import { setAdminSessionCookie } from "@/lib/auth/session.server";

export async function POST(request: NextRequest) {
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

  await setAdminSessionCookie(result.accessToken, remember);

  return NextResponse.json({
    admin: {
      id: result.admin.id,
      email: result.admin.email,
      fullName: result.admin.fullName,
    },
  });
}