import { Suspense } from "react";
import { PartnerDetailPageContent } from "@/components/partners/partner-detail-page-content";
import { PartnerDetailSkeleton } from "@/components/partners/partner-detail-skeleton";

export default function PartnerDetailPage({
  params,
}: PageProps<"/partners/[partnerId]">) {
  return (
    <Suspense fallback={<PartnerDetailSkeleton />}>
      <PartnerDetailPageContent params={params} />
    </Suspense>
  );
}