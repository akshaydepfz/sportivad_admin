import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { CustomerDetailView } from "@/components/customers/customer-detail-view";
import { fetchAdminCustomerDetail } from "@/lib/customers/admin-customers";

export const instant = false;

export default async function CustomerDetailPage({
  params,
}: PageProps<"/customers/[customerId]">) {
  await connection();
  const { customerId } = await params;
  const result = await fetchAdminCustomerDetail(customerId);
  if (!result) notFound();

  return (
    <AdminShell
      activeNavId="customers"
      showNotificationStrip={false}
      header={{
        section: "Management",
        title: "Customer Details",
        searchPlaceholder: "Search name, ID, phone, email or city...",
      }}
    >
      <CustomerDetailView detail={result.detail} source={result.source} />
    </AdminShell>
  );
}