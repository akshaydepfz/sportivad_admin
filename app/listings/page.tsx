import { connection } from "next/server";
import { AdminShell } from "@/components/admin/admin-shell";
import { ListingsManagement } from "@/components/listings/listings-management";
import { fetchAdminListingsList } from "@/lib/listings/admin-listings";

export const instant = false;

export default async function ListingsPage() {
  await connection();
  const initial = await fetchAdminListingsList({ tab: "All", type: "All" });

  return (
    <AdminShell
      activeNavId="listings"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Management", current: "Listings" },
        searchPlaceholder: "Search listing, partner, or ID...",
      }}
    >
      <ListingsManagement initial={initial} />
    </AdminShell>
  );
}