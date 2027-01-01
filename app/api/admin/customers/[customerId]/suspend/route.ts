import { NextResponse } from "next/server";
import { suspendAdminCustomer } from "@/lib/customers/admin-customers";
import { SportivadApiErrorResponse } from "@/lib/sportivad/server-client";

export async function POST(
  request: Request,
  context: { params: Promise<{ customerId: string }> }
) {
  try {
    const { customerId } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { reason?: string };
    await suspendAdminCustomer(customerId, { reason: body.reason });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof SportivadApiErrorResponse) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to suspend customer";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}