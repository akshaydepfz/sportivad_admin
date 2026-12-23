import { AdminShell } from "@/components/admin/admin-shell";
import { CustomersManagement } from "@/components/customers/customers-management";

export default function CustomersPage() {
  return (
    <AdminShell
      activeNavId="customers"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Management", current: "Customers" },
        searchPlaceholder: "Search name, ID, phone, email or city...",
      }}
    >
      <CustomersManagement />
    </AdminShell>
  );
}