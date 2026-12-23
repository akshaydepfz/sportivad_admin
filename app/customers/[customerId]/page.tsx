import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { CustomerDetailView } from "@/components/customers/customer-detail-view";
import { getAllCustomerIds, getCustomerDetail } from "@/lib/customer-detail-data";

export function generateStaticParams() {
  return getAllCustomerIds().map((customerId) => ({ customerId }));
}

export default async function CustomerDetailPage({
  params,
}: PageProps<"/customers/[customerId]">) {
  const { customerId } = await params;
  const detail = getCustomerDetail(customerId);
  if (!detail) notFound();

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
      <CustomerDetailView detail={detail} />
    </AdminShell>
  );
}