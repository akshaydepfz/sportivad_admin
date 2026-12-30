import { connection } from "next/server";
import { AdminShell } from "@/components/admin/admin-shell";
import { CustomersManagement } from "@/components/customers/customers-management";
import { fetchAdminCustomersList } from "@/lib/customers/admin-customers";

export const instant = false;

export default async function CustomersPage() {
  await connection();
  const initial = await fetchAdminCustomersList({ tab: "All" });

  return (
    <AdminShell
      activeNavId="customers"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Management", current: "Customers" },
        searchPlaceholder: "Search name, ID, phone, email or city...",
      }}
    >
      <CustomersManagement initial={initial} />
    </AdminShell>
  );
}