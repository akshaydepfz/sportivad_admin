import { AdminShell } from "@/components/admin/admin-shell";
import { BookingsManagement } from "@/components/bookings/bookings-management";

export default function BookingsPage() {
  return (
    <AdminShell
      activeNavId="bookings"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Management", current: "Bookings" },
        searchPlaceholder: "Search booking ID, customer, venue or partner...",
      }}
    >
      <BookingsManagement />
    </AdminShell>
  );
}