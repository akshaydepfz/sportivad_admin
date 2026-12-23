import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { TicketDetailView } from "@/components/support/ticket-detail-view";
import { getAllTicketIds, getTicketDetail } from "@/lib/ticket-detail-data";

export function generateStaticParams() {
  return getAllTicketIds().map((ticketId) => ({ ticketId }));
}

export default async function TicketDetailPage({
  params,
}: PageProps<"/support/tickets/[ticketId]">) {
  const { ticketId } = await params;
  const detail = getTicketDetail(ticketId);
  if (!detail) notFound();

  return (
    <AdminShell
      activeNavId="support"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Support · All Tickets", current: ticketId },
        searchPlaceholder: "Search ticket ID, customer, subject or status...",
      }}
    >
      <TicketDetailView detail={detail} />
    </AdminShell>
  );
}