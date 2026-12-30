import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { PartnerDetailView } from "@/components/partners/partner-detail-view";
import { fetchAdminPartnerDetail } from "@/lib/partners/admin-partners";

/** Admin partner detail is always request-time (API + dynamic id). */
export const instant = false;

export default async function PartnerDetailPage({
  params,
}: PageProps<"/partners/[partnerId]">) {
  await connection();
  const { partnerId } = await params;
  const result = await fetchAdminPartnerDetail(partnerId);
  if (!result) notFound();

  return (
    <AdminShell
      activeNavId="partners"
      showNotificationStrip={false}
      header={{
        section: "Management",
        title: "Partner Details",
        searchPlaceholder: "Search partner records...",
      }}
    >
      <PartnerDetailView detail={result.detail} />
    </AdminShell>
  );
}