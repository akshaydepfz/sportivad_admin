import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { CoPlayerMatchDetailView } from "@/components/co-players/co-player-match-detail-view";
import {
  getAllCoPlayerMatchIds,
  getCoPlayerMatchDetail,
} from "@/lib/co-player-match-detail-data";

export function generateStaticParams() {
  return getAllCoPlayerMatchIds().map((matchId) => ({ matchId }));
}

export default async function CoPlayerMatchDetailPage({
  params,
}: PageProps<"/co-players/[matchId]">) {
  const { matchId } = await params;
  const detail = getCoPlayerMatchDetail(matchId);
  if (!detail) notFound();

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
      <CoPlayerMatchDetailView detail={detail} />
    </AdminShell>
  );
}