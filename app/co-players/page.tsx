import { AdminShell } from "@/components/admin/admin-shell";
import { CoPlayersManagement } from "@/components/co-players/co-players-management";

export default function CoPlayersPage() {
  return (
    <AdminShell
      activeNavId="co-players"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Management", current: "Co-Players" },
        searchPlaceholder: "Search match ID, title, or creator...",
      }}
    >
      <CoPlayersManagement />
    </AdminShell>
  );
}