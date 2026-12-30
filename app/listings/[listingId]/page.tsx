import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { ListingDetailView } from "@/components/listings/listing-detail-view";
import { fetchAdminListingDetail } from "@/lib/listings/admin-listings";

export const instant = false;

export default async function ListingDetailPage({
  params,
}: PageProps<"/listings/[listingId]">) {
  await connection();
  const { listingId } = await params;
  const result = await fetchAdminListingDetail(listingId);
  if (!result) notFound();

  return (
    <AdminShell
      activeNavId="listings"
      showNotificationStrip={false}
      header={{
        section: "Management",
        title: "Listing Details & Review",
        searchPlaceholder: "Search listing, partner, or ID...",
      }}
    >
      <ListingDetailView detail={result.detail} source={result.source} />
    </AdminShell>
  );
}