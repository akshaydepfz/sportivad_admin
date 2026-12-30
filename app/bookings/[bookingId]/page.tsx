import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { BookingDetailView } from "@/components/bookings/booking-detail-view";
import { fetchAdminBookingDetail } from "@/lib/bookings/admin-bookings";

export const instant = false;

export default async function BookingDetailPage({
  params,
}: PageProps<"/bookings/[bookingId]">) {
  await connection();
  const { bookingId } = await params;
  const result = await fetchAdminBookingDetail(bookingId);
  if (!result) notFound();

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
      <BookingDetailView detail={result.detail} source={result.source} />
    </AdminShell>
  );
}