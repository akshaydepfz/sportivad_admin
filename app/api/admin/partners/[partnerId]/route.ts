import { NextResponse } from "next/server";
import { fetchAdminPartnerDetail } from "@/lib/partners/admin-partners";

export async function GET(
  _request: Request,
  context: { params: Promise<{ partnerId: string }> }
) {
  try {
    const { partnerId } = await context.params;
    const result = await fetchAdminPartnerDetail(partnerId);
    if (!result) {
      return NextResponse.json({ error: "Partner not found" }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load partner";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}