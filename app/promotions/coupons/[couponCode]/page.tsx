import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { CouponDetailView } from "@/components/promotions/coupon-detail-view";
import { getAllCouponCodes, getCouponDetail } from "@/lib/coupon-detail-data";

export function generateStaticParams() {
  return getAllCouponCodes().map((couponCode) => ({ couponCode }));
}

export default async function CouponDetailPage({
  params,
}: PageProps<"/promotions/coupons/[couponCode]">) {
  const { couponCode } = await params;
  const detail = getCouponDetail(couponCode);
  if (!detail) notFound();

  return (
    <AdminShell
      activeNavId="promotions"
      showNotificationStrip={false}
      header={{
        section: "Platform",
        title: "Coupon Details",
        searchPlaceholder: "Search coupon code, campaign or status...",
      }}
    >
      <CouponDetailView detail={detail} />
    </AdminShell>
  );
}