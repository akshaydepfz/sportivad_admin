import { AdminShell } from "@/components/admin/admin-shell";
import { SupportCenterManagement } from "@/components/support/support-center-management";

export default function SupportPage() {
  return (
    <AdminShell
      activeNavId="support"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Platform", current: "Support" },
        searchPlaceholder: "Search ticket ID, customer, subject or status...",
      }}
    >
      <SupportCenterManagement />
    </AdminShell>
  );
}