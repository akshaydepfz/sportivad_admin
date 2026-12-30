import { AdminShell } from "@/components/admin/admin-shell";
import { ListingDetailSkeleton } from "@/components/listings/listing-detail-skeleton";

export default function ListingDetailLoading() {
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
      <ListingDetailSkeleton />
    </AdminShell>
  );
}