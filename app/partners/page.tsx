import { Suspense } from "react";
import { PartnersPageContent } from "@/components/partners/partners-page-content";
import { PartnersListSkeleton } from "@/components/partners/partners-list-skeleton";

export default function PartnersPage() {
  return (
    <Suspense fallback={<PartnersListSkeleton />}>
      <PartnersPageContent />
    </Suspense>
  );
}