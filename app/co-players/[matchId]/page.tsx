import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { CoPlayerMatchDetailView } from "@/components/co-players/co-player-match-detail-view";
import { fetchAdminCoplayerDetail } from "@/lib/co-players/admin-co-players";

export const instant = false;

export default async function CoPlayerMatchDetailPage({
  params,
}: PageProps<"/co-players/[matchId]">) {
  await connection();
  const { matchId } = await params;
  const result = await fetchAdminCoplayerDetail(matchId);
  if (!result) notFound();

  return (
    <AdminShell
      activeNavId="co-players"
      showNotificationStrip={false}
      header={{
        section: "Management",
        title: "Co-Player Match Details",
        searchPlaceholder: "Search match ID, title, or creator...",
      }}
    >
      <CoPlayerMatchDetailView detail={result.detail} source={result.source} />
    </AdminShell>
  );
}