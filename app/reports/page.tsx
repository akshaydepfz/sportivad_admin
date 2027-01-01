import { AdminShell } from "@/components/admin/admin-shell";
import { ReportsAnalytics } from "@/components/reports/reports-analytics";

export default function ReportsPage() {
  return (
    <AdminShell
      activeNavId="reports"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "System", current: "Reports & Analytics" },
        searchPlaceholder: "Search report name, ID or category...",
      }}
    >
      <ReportsAnalytics />
    </AdminShell>
  );
}