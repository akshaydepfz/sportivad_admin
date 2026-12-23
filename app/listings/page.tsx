import { AdminShell } from "@/components/admin/admin-shell";
import { ListingsManagement } from "@/components/listings/listings-management";

export default function ListingsPage() {
  return (
    <AdminShell
      activeNavId="listings"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Management", current: "Listings" },
        searchPlaceholder: "Search listing, partner, or ID...",
      }}
    >
      <ListingsManagement />
    </AdminShell>
  );
}