import { AdminShell } from "@/components/admin/admin-shell";
import { BookingDetailSkeleton } from "@/components/bookings/booking-detail-skeleton";

export default function BookingDetailLoading() {
  return (
    <AdminShell
      activeNavId="bookings"
      showNotificationStrip={false}
      header={{
        section: "Management",
        title: "Booking Details",
        searchPlaceholder: "Search booking ID, customer, venue or partner...",
      }}
    >
      <BookingDetailSkeleton />
    </AdminShell>
  );
}