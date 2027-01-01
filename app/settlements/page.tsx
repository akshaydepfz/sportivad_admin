import { AdminShell } from "@/components/admin/admin-shell";
import { SettlementsManagement } from "@/components/settlements/settlements-management";

export default function SettlementsPage() {
  return (
    <AdminShell
      activeNavId="settlements"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Management", current: "Settlements" },
        searchPlaceholder: "Search batch ID, payout reference, partner or UTR...",
      }}
    >
      <SettlementsManagement />
    </AdminShell>
  );
}