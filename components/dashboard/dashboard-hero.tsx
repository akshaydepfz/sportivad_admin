import { ChevronDown, Download } from "lucide-react";
import { headerNotifications } from "@/lib/dashboard-data";
import { Button } from "@/components/ui/button";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";

export function DashboardHero() {
  return (
    <section className="space-y-gutter-lg">
      <p className="font-body text-body-sm text-muted-text lg:hidden">
        Dec 1 – Dec 23, 2026
      </p>
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-gutter-lg">
        <div>
          <p className="font-body text-body-sm text-muted-text">Good morning, Admin</p>
          <h2 className="font-display text-display-md text-on-surface tracking-tight mt-0.5 max-w-2xl">
            Here&apos;s what&apos;s happening across Sportivad today.
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <SegmentedTabs
            ariaLabel="Dashboard date range"
            options={["Last 30 Days", "Today", "Last 7 Days", "Custom"]}
            defaultValue="Last 30 Days"
          />
          <Button variant="primary">
            <Download className="w-4 h-4" aria-hidden />
            <span>Export Report</span>
          </Button>
        </div>
      </div>

      <div className="lg:hidden bg-surface border border-border rounded-lg p-gutter-lg space-y-gutter-sm">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-md text-muted-text">Notifications</span>
          <button type="button" className="inline-flex items-center gap-1 font-label text-label-md text-primary">
            3 New <ChevronDown className="w-3 h-3" aria-hidden />
          </button>
        </div>
        <ul className="space-y-gutter-sm text-body-sm text-muted-text">
          {headerNotifications.map((n) => (
            <li key={n.title}>
              <span className="text-on-surface font-label text-label-md block">{n.title}</span>
              {n.time}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}