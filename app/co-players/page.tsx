import { connection } from "next/server";
import { AdminShell } from "@/components/admin/admin-shell";
import { CoPlayersManagement } from "@/components/co-players/co-players-management";
import { fetchAdminCoplayersList } from "@/lib/co-players/admin-co-players";

export const instant = false;

export default async function CoPlayersPage() {
  await connection();
  const initial = await fetchAdminCoplayersList({ tab: "all" });

  return (
    <AdminShell
      activeNavId="co-players"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Management", current: "Co-Players" },
        searchPlaceholder: "Search match ID, title, or creator...",
      }}
    >
      <CoPlayersManagement initial={initial} />
    </AdminShell>
  );
}