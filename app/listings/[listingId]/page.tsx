import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { ListingDetailView } from "@/components/listings/listing-detail-view";
import { getAllListingIds, getListingDetail } from "@/lib/listing-detail-data";

export function generateStaticParams() {
  return getAllListingIds().map((listingId) => ({ listingId }));
}

export default async function ListingDetailPage({
  params,
}: PageProps<"/listings/[listingId]">) {
  const { listingId } = await params;
  const detail = getListingDetail(listingId);
  if (!detail) notFound();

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
      <ListingDetailView detail={detail} />
    </AdminShell>
  );
}