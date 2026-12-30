import { connection } from "next/server";
import { AdminShell } from "@/components/admin/admin-shell";
import { BookingsManagement } from "@/components/bookings/bookings-management";
import { fetchAdminBookingsList } from "@/lib/bookings/admin-bookings";

export const instant = false;

export default async function BookingsPage() {
  await connection();
  const initial = await fetchAdminBookingsList({ tab: "All" });

  return (
    <AdminShell
      activeNavId="bookings"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Management", current: "Bookings" },
        searchPlaceholder: "Search booking ID, customer, venue or partner...",
      }}
    >
      <BookingsManagement initial={initial} />
    </AdminShell>
  );
}