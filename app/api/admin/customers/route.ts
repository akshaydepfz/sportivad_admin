import { NextRequest, NextResponse } from "next/server";
import { fetchAdminCustomersList } from "@/lib/customers/admin-customers";
import type { CustomerTab } from "@/lib/customers-data";

const tabs: CustomerTab[] = ["All", "Active", "Inactive", "Suspended"];

function parseTab(raw: string | null): CustomerTab {
  if (raw && tabs.includes(raw as CustomerTab)) {
    return raw as CustomerTab;
  }
  return "All";
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const tab = parseTab(searchParams.get("tab"));
    const q = searchParams.get("q") ?? undefined;
    const limit = Number(searchParams.get("limit") ?? "50");
    const offset = Number(searchParams.get("offset") ?? "0");

    const result = await fetchAdminCustomersList({
      tab,
      q,
      limit: Number.isFinite(limit) ? limit : 50,
      offset: Number.isFinite(offset) ? offset : 0,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load customers";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}