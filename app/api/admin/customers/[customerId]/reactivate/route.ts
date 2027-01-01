import { NextResponse } from "next/server";
import { reactivateAdminCustomer } from "@/lib/customers/admin-customers";
import { SportivadApiErrorResponse } from "@/lib/sportivad/server-client";

export async function POST(
  _request: Request,
  context: { params: Promise<{ customerId: string }> }
) {
  try {
    const { customerId } = await context.params;
    await reactivateAdminCustomer(customerId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof SportivadApiErrorResponse) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : "Failed to reactivate customer";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}