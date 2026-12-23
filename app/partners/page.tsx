import { AdminShell } from "@/components/admin/admin-shell";
import { PartnersManagement } from "@/components/partners/partners-management";
import { fetchAdminPartnersList } from "@/lib/partners/admin-partners";

export default async function PartnersPage() {
  const initial = await fetchAdminPartnersList({ tab: "All" });

  return (
    <AdminShell
      activeNavId="partners"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Management", current: "Partners" },
        searchPlaceholder: "Search partners...",
      }}
    >
      <PartnersManagement initial={initial} />
    </AdminShell>
  );
}