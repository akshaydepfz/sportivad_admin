import { AdminShell } from "@/components/admin/admin-shell";
import { BookingDistribution } from "@/components/dashboard/booking-distribution";
import { DashboardHero } from "@/components/dashboard/dashboard-hero";
import { InsightsPanels } from "@/components/dashboard/insights-panels";
import {
  PendingListingsPanel,
  PendingPartnersTable,
} from "@/components/dashboard/pending-tables";
import { RecentBookingsTable } from "@/components/dashboard/recent-bookings-table";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { KpiCard } from "@/components/ui/kpi-card";
import { kpiCards } from "@/lib/dashboard-data";

export default function Home() {
  return (
    <AdminShell activeNavId="dashboard">
      <div className="px-page-margin py-section max-w-[1440px] mx-auto w-full space-y-section">
        <DashboardHero />

        <section
          aria-label="Key performance indicators"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch"
        >
          {kpiCards.map((card) => (
            <KpiCard key={card.id} card={card} />
          ))}
        </section>

        <section
          aria-label="Analytics overview"
          className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch"
        >
          <RevenueChart />
          <BookingDistribution />
        </section>

        <section
          aria-label="Pending reviews"
          className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-lg items-start"
        >
          <PendingPartnersTable />
          <PendingListingsPanel />
        </section>

        <RecentBookingsTable />

        <InsightsPanels />
      </div>
    </AdminShell>
  );
}