import { AdminShell } from "@/components/admin/admin-shell";
import { PromotionsManagement } from "@/components/promotions/promotions-management";

export default function PromotionsPage() {
  return (
    <AdminShell
      activeNavId="promotions"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Platform", current: "Promotions" },
        searchPlaceholder: "Search coupon code, campaign or status...",
      }}
    >
      <PromotionsManagement />
    </AdminShell>
  );
}