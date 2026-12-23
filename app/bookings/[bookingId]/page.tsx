import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { BookingDetailView } from "@/components/bookings/booking-detail-view";
import { getAllBookingIds, getBookingDetail } from "@/lib/booking-detail-data";

export function generateStaticParams() {
  return getAllBookingIds().map((bookingId) => ({ bookingId }));
}

export default async function BookingDetailPage({
  params,
}: PageProps<"/bookings/[bookingId]">) {
  const { bookingId } = await params;
  const detail = getBookingDetail(bookingId);
  if (!detail) notFound();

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
      <BookingDetailView detail={detail} />
    </AdminShell>
  );
}