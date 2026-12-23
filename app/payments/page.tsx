import { AdminShell } from "@/components/admin/admin-shell";
import { PaymentsEarnings } from "@/components/payments/payments-earnings";

export default function PaymentsPage() {
  return (
    <AdminShell
      activeNavId="payments"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Management", current: "Payments & Refunds" },
        searchPlaceholder: "Search transaction ID, booking, customer or partner...",
      }}
    >
      <PaymentsEarnings />
    </AdminShell>
  );
}