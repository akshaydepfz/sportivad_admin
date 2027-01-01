import { NextResponse } from "next/server";
import { suspendAdminPartner } from "@/lib/partners/admin-partners";
import { mapPartnerDetail } from "@/lib/partners/map-from-api";
import { SportivadApiErrorResponse } from "@/lib/sportivad/server-client";

export async function POST(
  request: Request,
  context: { params: Promise<{ partnerId: string }> }
) {
  try {
    const { partnerId } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { reason?: string };
    const row = await suspendAdminPartner(partnerId, { reason: body.reason });
    return NextResponse.json({ detail: mapPartnerDetail(row), source: "api" as const });
  } catch (error) {
    if (error instanceof SportivadApiErrorResponse) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to suspend partner";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}