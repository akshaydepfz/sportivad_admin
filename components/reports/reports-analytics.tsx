"use client";

import { useMemo, useState } from "react";
import {
  BarChart3,
  CalendarCheck,
  Download,
  FileSpreadsheet,
  IndianRupee,
  LineChart,
  RefreshCw,
  Search,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  cityPerformance,
  formatReportAmount,
  reportsAnalyticsKpis,
  reportsListTotal,
  savedReports,
  sportMix,
  type ReportCategory,
  type ReportCategoryTab,
  type SavedReport,
} from "@/lib/reports-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const categoryTabs: { id: ReportCategoryTab; label: string }[] = [
  { id: "All", label: "All Reports" },
  { id: "Revenue", label: "Revenue" },
  { id: "Bookings", label: "Bookings" },
  { id: "Partners", label: "Partners" },
  { id: "Customers", label: "Customers" },
  { id: "Payments", label: "Payments" },
  { id: "Operations", label: "Operations" },
];

function categoryBadge(category: ReportCategory) {
  return <Badge variant="neutral">{category}</Badge>;
}

export function ReportsAnalytics() {
  const [chartRange, setChartRange] = useState("30 Days");
  const [categoryTab, setCategoryTab] = useState<ReportCategoryTab>("All");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const filteredReports = useMemo(() => {
    return savedReports.filter((r) => {
      if (categoryTab !== "All" && r.category !== categoryTab) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        r.id.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    });
  }, [categoryTab, search]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  const kpis = [
    { label: "Gross Merchandise", ...reportsAnalyticsKpis.grossMerchandise, icon: IndianRupee },
    { label: "Total Bookings", ...reportsAnalyticsKpis.totalBookings, icon: CalendarCheck },
    { label: "Avg Order Value", ...reportsAnalyticsKpis.avgOrderValue, icon: BarChart3 },
    { label: "Conversion Rate", ...reportsAnalyticsKpis.conversionRate, icon: LineChart },
    { label: "Repeat Customers", ...reportsAnalyticsKpis.repeatCustomers, icon: Users },
    { label: "Cancel Rate", ...reportsAnalyticsKpis.cancelRate, icon: TrendingDown, invertTrend: true },
  ];

  return (
    <>
      <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl pb-section">
        <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-lg">
          <div>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
              Reports & Analytics
            </h1>
            <p className="font-body text-body-md text-muted-text mt-gutter-xs">
              Platform performance insights, exports and scheduled business reports.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <select
              defaultValue="dec"
              aria-label="Analytics period"
              className="py-1.5 pl-3 pr-8 rounded-sm bg-surface border border-border font-label text-label-md text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="dec">Dec 2026</option>
              <option value="nov">Nov 2026</option>
              <option value="q3">Q3 2026</option>
              <option value="ytd">Year to date</option>
            </select>
            <Button variant="secondary" className="py-gutter-sm text-label-lg" onClick={() => showToast("Metrics refreshed")}>
              <RefreshCw className="w-4 h-4 text-primary" aria-hidden />
              Refresh
            </Button>
            <Button className="py-gutter-sm text-label-lg" onClick={() => showToast("Export started")}>
              <Download className="w-4 h-4" aria-hidden />
              Export Dashboard
            </Button>
          </div>
        </section>

        <section aria-label="Analytics KPIs" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            const up = kpi.footnote.includes("+");
            const down = kpi.footnote.includes("Cancel") || ("invertTrend" in kpi && kpi.invertTrend);
            return (
              <article
                key={kpi.label}
                className="rounded-lg border border-border bg-surface p-gutter-lg hover:border-border-strong transition-colors"
              >
                <div className="flex items-center justify-between gap-gutter-sm mb-2">
                  <span className="font-label text-label-md text-muted-text">{kpi.label}</span>
                  <span className="w-7 h-7 rounded-sm flex items-center justify-center bg-surface-subtle text-primary">
                    <Icon className="w-4 h-4" aria-hidden />
                  </span>
                </div>
                <p className="font-display text-display-md-mobile text-on-surface tabular-nums">{kpi.value}</p>
                <p className="font-body text-body-sm text-muted-text mt-0.5 flex items-center gap-1">
                  {up ? (
                    <TrendingUp className="w-3.5 h-3.5 text-secondary" aria-hidden />
                  ) : down ? (
                    <TrendingDown className="w-3.5 h-3.5 text-amber-accent" aria-hidden />
                  ) : null}
                  {kpi.footnote}
                </p>
              </article>
            );
          })}
        </section>

        <section className="grid lg:grid-cols-12 gap-gutter-lg">
          <article className="lg:col-span-8 bg-surface border border-border rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
            <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">Revenue & Bookings Trend</h2>
                <p className="font-body text-body-sm text-muted-text mt-0.5">
                  Compare GMV and confirmed booking volume over the selected period.
                </p>
              </div>
              <div className="flex flex-wrap gap-1 p-0.5 rounded-sm bg-surface-subtle border border-border">
                {["7 Days", "30 Days", "3 Months", "12 Months"].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setChartRange(opt)}
                    className={`px-gutter-md py-1 rounded-xs font-label text-label-sm transition-colors ${
                      chartRange === opt
                        ? "bg-surface text-primary shadow-sm"
                        : "text-muted-text hover:text-on-surface"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </header>
            <AnalyticsTrendChart />
          </article>

          <article className="lg:col-span-4 bg-surface border border-border rounded-lg p-gutter-xl space-y-gutter-lg">
            <SportMixPanel rows={sportMix} />
          </article>
        </section>

        <section className="grid lg:grid-cols-2 gap-gutter-lg">
          <article className="bg-surface border border-border rounded-lg p-gutter-xl">
            <h2 className="font-headline text-headline-md text-on-surface">Top Cities</h2>
            <p className="font-body text-body-sm text-muted-text mt-0.5 mb-gutter-lg">
              Bookings and revenue by city for the current period.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[320px] text-left">
                <thead>
                  <tr className="border-b border-border font-label text-label-sm text-muted-text uppercase tracking-wide">
                    <th className="pb-gutter-sm pr-2">City</th>
                    <th className="pb-gutter-sm px-2 text-right">Bookings</th>
                    <th className="pb-gutter-sm px-2 text-right">Revenue</th>
                    <th className="pb-gutter-sm pl-2 text-right">Growth</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-body text-body-sm">
                  {cityPerformance.map((row) => (
                    <tr key={row.city}>
                      <td className="py-2.5 pr-2 font-label text-label-md text-on-surface">{row.city}</td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{row.bookings.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{formatReportAmount(row.revenue)}</td>
                      <td className="py-2.5 pl-2 text-right tabular-nums text-secondary font-label text-label-sm">
                        +{row.growthPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="bg-surface border border-border rounded-lg p-gutter-xl">
            <h2 className="font-headline text-headline-md text-on-surface">Quick Insights</h2>
            <ul className="mt-gutter-lg space-y-gutter-md font-body text-body-sm">
              <InsightItem
                title="Peak booking window"
                detail="Fri–Sun, 5 PM – 9 PM accounts for 41% of turf bookings in Kozhikode and Kochi."
              />
              <InsightItem
                title="Highest AOV sport"
                detail="Adventure experiences average ₹3,420 per booking, 34% above platform AOV."
              />
              <InsightItem
                title="Partner utilisation"
                detail="Top quartile partners run at 78% slot fill vs 52% platform median."
              />
              <InsightItem
                title="Refund rate"
                detail="Online payments refunded: 2.1% of GMV, mostly cancellation within policy window."
              />
            </ul>
          </article>
        </section>

        <article className="bg-surface border border-border rounded-lg overflow-hidden">
          <header className="p-gutter-lg border-b border-border space-y-gutter-md">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">Saved Reports</h2>
                <p className="font-body text-body-sm text-muted-text mt-0.5">
                  Download standard reports or open scheduled exports.
                </p>
              </div>
              <Button variant="secondary" className="text-label-md py-1.5 w-fit" onClick={() => showToast("Custom report builder coming soon")}>
                <FileSpreadsheet className="w-4 h-4" aria-hidden />
                Build Custom Report
              </Button>
            </div>
            <div
              role="tablist"
              aria-label="Report categories"
              className="flex flex-wrap gap-gutter-xs border-b border-border pb-gutter-sm"
            >
              {categoryTabs.map((tab) => {
                const active = categoryTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategoryTab(tab.id)}
                    className={`px-gutter-md py-1.5 rounded-sm font-label text-label-md transition-colors ${
                      active
                        ? "bg-primary text-on-primary"
                        : "text-muted-text hover:bg-surface-subtle hover:text-on-surface"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <div className="relative max-w-md">
              <Search
                className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved reports..."
                aria-label="Search reports"
                className="w-full pl-8 pr-3 py-1.5 rounded-sm bg-surface border border-border text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left">
              <thead className="bg-surface-subtle/80 border-b border-border">
                <tr className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                  {["Report", "Category", "Schedule", "Last Generated", "Format", "Actions"].map(
                    (col, i) => (
                      <th
                        key={col}
                        className={`px-2 py-gutter-md whitespace-nowrap ${
                          i === 0 ? "pl-gutter-lg" : ""
                        } ${col === "Actions" ? "pr-gutter-lg text-right" : ""}`}
                      >
                        {col}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredReports.map((r) => (
                  <ReportRow key={r.id} report={r} onDownload={() => showToast(`Downloading ${r.name}…`)} />
                ))}
              </tbody>
            </table>
          </div>
          <footer className="px-gutter-lg py-gutter-md border-t border-border">
            <p className="font-body text-body-sm text-muted-text tabular-nums">
              Showing {filteredReports.length} of {reportsListTotal.toLocaleString("en-IN")} saved reports
            </p>
          </footer>
        </article>
      </div>

      {toast ? (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 px-gutter-lg py-gutter-md rounded-lg bg-on-surface text-on-primary font-label text-label-md shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </>
  );
}

function SportMixPanel({ rows }: { rows: typeof sportMix }) {
  return (
    <>
      <h2 className="font-headline text-headline-md text-on-surface">Bookings by Sport</h2>
      <p className="font-body text-body-sm text-muted-text mt-0.5">
        Share of confirmed bookings by category.
      </p>
      <ul className="space-y-gutter-md mt-gutter-lg">
        {rows.map((s) => (
          <li key={s.sport}>
            <div className="flex justify-between gap-2 font-label text-label-md text-on-surface mb-1">
              <span className="truncate">{s.sport}</span>
              <span className="tabular-nums text-muted-text">{s.sharePct}%</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden bg-surface-subtle border border-border">
              <span className="block h-full bg-primary rounded-full" style={{ width: `${s.sharePct}%` }} />
            </div>
            <p className="font-body text-body-sm text-muted-text mt-0.5 tabular-nums">
              {s.bookings.toLocaleString("en-IN")} bookings
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

function InsightItem({ title, detail }: { title: string; detail: string }) {
  return (
    <li className="rounded-md border border-border p-gutter-md bg-surface-subtle/40">
      <p className="font-label text-label-md text-on-surface">{title}</p>
      <p className="text-muted-text mt-0.5">{detail}</p>
    </li>
  );
}

function ReportRow({
  report,
  onDownload,
}: {
  report: SavedReport;
  onDownload: () => void;
}) {
  return (
    <tr className="hover:bg-surface-subtle/70 transition-colors">
      <td className="pl-gutter-lg pr-2 py-2.5 max-w-xs">
        <p className="font-label text-label-md text-on-surface">{report.name}</p>
        <p className="font-body text-body-sm text-muted-text line-clamp-1">{report.description}</p>
        <p className="font-label text-label-sm text-muted-text tabular-nums mt-0.5">{report.id}</p>
      </td>
      <td className="px-2 py-2.5 whitespace-nowrap">{categoryBadge(report.category)}</td>
      <td className="px-2 py-2.5 font-body text-body-sm text-on-surface whitespace-nowrap">{report.schedule}</td>
      <td className="px-2 py-2.5 font-body text-body-sm text-muted-text whitespace-nowrap tabular-nums">
        {report.lastGenerated}
      </td>
      <td className="px-2 py-2.5 font-label text-label-sm text-on-surface">{report.format}</td>
      <td className="pl-2 pr-gutter-lg py-2.5 text-right whitespace-nowrap">
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex items-center gap-1 font-label text-label-sm text-primary hover:underline"
        >
          <Download className="w-3.5 h-3.5" aria-hidden />
          Download
        </button>
      </td>
    </tr>
  );
}

function AnalyticsTrendChart() {
  return (
    <svg
      viewBox="0 0 640 190"
      className="w-full h-48"
      role="img"
      aria-label="Revenue and bookings trend chart"
    >
      <line x1="42" y1="20" x2="628" y2="20" stroke="#E8ECE8" strokeDasharray="3 3" />
      <line x1="42" y1="60" x2="628" y2="60" stroke="#E8ECE8" strokeDasharray="3 3" />
      <line x1="42" y1="100" x2="628" y2="100" stroke="#E8ECE8" strokeDasharray="3 3" />
      <line x1="42" y1="140" x2="628" y2="140" stroke="#E8ECE8" />
      <text x={2} y={24} fill="#57615A" fontSize={10} fontFamily="Inter, sans-serif">
        ₹35L
      </text>
      <text x={2} y={104} fill="#57615A" fontSize={10} fontFamily="Inter, sans-serif">
        ₹20L
      </text>
      <text x={12} y={144} fill="#57615A" fontSize={10} fontFamily="Inter, sans-serif">
        ₹0
      </text>
      <polyline
        points="56,100 138,88 220,92 302,72 384,64 466,52 548,42 620,36"
        fill="none"
        stroke="#153D2E"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="56,128 138,120 220,118 302,108 384,100 466,94 548,88 620,82"
        fill="none"
        stroke="#B8F36B"
        strokeWidth={2}
        strokeDasharray="5 3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[
        ["01 Dec", 44],
        ["08 Dec", 172],
        ["15 Dec", 300],
        ["22 Dec", 428],
        ["28 Dec", 536],
      ].map(([label, x]) => (
        <text
          key={label as string}
          x={x as number}
          y={164}
          fill="#57615A"
          fontSize={10}
          fontFamily="Inter, sans-serif"
        >
          {label}
        </text>
      ))}
      <text x={480} y={30} fill="#57615A" fontSize={10} fontFamily="Inter, sans-serif">
        — GMV
      </text>
      <text x={520} y={30} fill="#57615A" fontSize={10} fontFamily="Inter, sans-serif">
        ··· Bookings
      </text>
    </svg>
  );
}