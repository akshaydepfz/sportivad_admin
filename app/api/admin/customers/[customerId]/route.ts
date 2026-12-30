import { NextRequest, NextResponse } from "next/server";
import { fetchAdminCustomerDetail } from "@/lib/customers/admin-customers";

type RouteContext = { params: Promise<{ customerId: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { customerId } = await context.params;
    const result = await fetchAdminCustomerDetail(customerId);
    if (!result) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load customer";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}