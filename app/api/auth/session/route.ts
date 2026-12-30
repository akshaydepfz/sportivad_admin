import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/session.server";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  return NextResponse.json({
    admin: {
      id: admin.id,
      email: admin.email,
      fullName: admin.fullName,
    },
  });
}