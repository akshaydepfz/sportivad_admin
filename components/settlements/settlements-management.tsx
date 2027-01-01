"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import {
  AlertCircle,
  ArrowDownRight,
  Banknote,
  CalendarClock,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Search,
  TrendingUp,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  formatSettlementAmount,
  partnerSettlements,
  settlementBatches,
  settlementKpis,
  settlementListTotal,
  type PartnerSettlementRow,
  type PartnerSettlementStatus,
  type SettlementBatch,
  type SettlementStatus,
} from "@/lib/settlements-data";

type BatchTab = "All" | SettlementStatus;
type PartnerTab = "All" | PartnerSettlementStatus;

type DrawerState =
  | { mode: "batch"; batchId: string }
  | { mode: "partner"; partnerId: string }
  | null;

const batchTabs: { id: BatchTab; label: string }[] = [
  { id: "All", label: "All Batches" },
  { id: "Completed", label: "Completed" },
  { id: "Processing", label: "Processing" },
  { id: "Scheduled", label: "Scheduled" },
  { id: "Failed", label: "Failed" },
];

const partnerTabs: { id: PartnerTab; label: string }[] = [
  { id: "All", label: "All Partners" },
  { id: "Ready", label: "Ready" },
  { id: "On Hold", label: "On Hold" },
  { id: "Paid", label: "Paid" },
];

function batchStatusBadge(status: SettlementStatus) {
  switch (status) {
    case "Completed":
      return (
        <Badge variant="success" dot>
          Completed
        </Badge>
      );
    case "Processing":
      return (
        <Badge variant="warning" dot>
          Processing
        </Badge>
      );
    case "Scheduled":
      return (
        <Badge variant="neutral" dot>
          Scheduled
        </Badge>
      );
    case "Failed":
      return (
        <Badge variant="error" dot>
          Failed
        </Badge>
      );
  }
}

function partnerStatusBadge(status: PartnerSettlementStatus) {
  switch (status) {
    case "Paid":
      return (
        <Badge variant="success" dot>
          Paid
        </Badge>
      );
    case "Ready":
      return (
        <Badge variant="warning" dot>
          Ready
        </Badge>
      );
    case "On Hold":
      return (
        <Badge variant="error" dot>
          On Hold
        </Badge>
      );
  }
}

export function SettlementsManagement() {
  const [batchTab, setBatchTab] = useState<BatchTab>("All");
  const [partnerTab, setPartnerTab] = useState<PartnerTab>("All");
  const [batchSearch, setBatchSearch] = useState("");
  const [periodFilter, setPeriodFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [drawer, setDrawer] = useState<DrawerState>(null);

  const filteredBatches = useMemo(() => {
    return settlementBatches.filter((b) => {
      if (batchTab !== "All" && b.status !== batchTab) return false;
      if (statusFilter !== "All" && b.status !== statusFilter) return false;
      if (periodFilter !== "All" && b.period !== periodFilter) return false;
      if (!batchSearch.trim()) return true;
      const q = batchSearch.toLowerCase();
      return (
        b.batchId.toLowerCase().includes(q) ||
        b.reference.toLowerCase().includes(q) ||
        b.bankRef.toLowerCase().includes(q) ||
        b.period.toLowerCase().includes(q)
      );
    });
  }, [batchTab, batchSearch, periodFilter, statusFilter]);

  const filteredPartners = useMemo(() => {
    return partnerSettlements.filter((p) => partnerTab === "All" || p.status === partnerTab);
  }, [partnerTab]);

  const activeBatch =
    drawer?.mode === "batch"
      ? (settlementBatches.find((b) => b.batchId === drawer.batchId) ?? settlementBatches[0]!)
      : null;
  const activePartner =
    drawer?.mode === "partner"
      ? (partnerSettlements.find((p) => p.partnerId === drawer.partnerId) ??
          partnerSettlements[0]!)
      : null;

  const periodOptions = [
    "All",
    ...Array.from(new Set(settlementBatches.map((b) => b.period))),
  ];

  return (
    <>
      <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl pb-section">
        <section
          aria-label="Settlements header"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-lg"
        >
          <div>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
              Partner Settlements
            </h1>
            <p className="font-body text-body-md text-muted-text mt-gutter-xs">
              Manage payout cycles, bank transfers and partner settlement status.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <select
              defaultValue="dec"
              aria-label="Settlement period"
              className="py-1.5 pl-3 pr-8 rounded-sm bg-surface border border-border font-label text-label-md text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="dec">Dec 2026 cycle</option>
              <option value="nov">Nov 2026 cycle</option>
              <option value="oct">Oct 2026 cycle</option>
            </select>
            <Button variant="secondary" className="py-gutter-sm text-label-lg">
              <Download className="w-4 h-4 text-primary" aria-hidden />
              Export Statement
            </Button>
          </div>
        </section>

        <section
          aria-label="Settlement KPIs"
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md"
        >
          <KpiCard
            label="Settled This Month"
            value={settlementKpis.settledThisMonth.value}
            footnote={settlementKpis.settledThisMonth.footnote}
            icon={CheckCircle2}
          />
          <KpiCard
            label="Pending Payout"
            value={settlementKpis.pendingPayout.value}
            footnote={settlementKpis.pendingPayout.footnote}
            icon={Clock}
            tint="amber"
          />
          <KpiCard
            label="Next Settlement Run"
            value={settlementKpis.nextCycle.value}
            footnote={settlementKpis.nextCycle.footnote}
            icon={CalendarClock}
          />
          <KpiCard
            label="Partners Paid"
            value={settlementKpis.partnersPaid.value}
            footnote={settlementKpis.partnersPaid.footnote}
            icon={Users}
          />
          <KpiCard
            label="On Hold"
            value={settlementKpis.onHold.value}
            footnote={settlementKpis.onHold.footnote}
            icon={AlertCircle}
            tint="amber"
          />
          <KpiCard
            label="Commission Retained"
            value={settlementKpis.commissionRetained.value}
            footnote={settlementKpis.commissionRetained.footnote}
            icon={Banknote}
            tint="primary"
          />
        </section>

        <article className="bg-surface border border-border rounded-lg overflow-hidden">
          <header className="p-gutter-lg border-b border-border space-y-gutter-md">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">Settlement Batches</h2>
                <p className="font-body text-body-sm text-muted-text mt-0.5">
                  Bi-weekly payout runs aggregating partner net earnings after commission.
                </p>
              </div>
            </div>
            <div
              role="tablist"
              aria-label="Batch status"
              className="flex flex-wrap gap-gutter-xs border-b border-border pb-gutter-sm"
            >
              {batchTabs.map((tab) => {
                const active = batchTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setBatchTab(tab.id)}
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
            <div className="flex flex-wrap items-center gap-gutter-xs">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden
                />
                <input
                  type="search"
                  value={batchSearch}
                  onChange={(e) => setBatchSearch(e.target.value)}
                  placeholder="Search batch, reference, UTR or period..."
                  aria-label="Search settlement batches"
                  className="w-full pl-8 pr-3 py-1.5 rounded-sm bg-surface border border-border text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <FilterSelect
                label="Period"
                value={periodFilter}
                onChange={setPeriodFilter}
                options={periodOptions}
                allLabel="All Periods"
              />
              <FilterSelect
                label="Status"
                value={statusFilter}
                onChange={setStatusFilter}
                options={["All", "Completed", "Processing", "Scheduled", "Failed"]}
                allLabel="All Statuses"
              />
            </div>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left">
              <thead className="bg-surface-subtle/80 border-b border-border">
                <tr className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                  {[
                    "Batch",
                    "Period",
                    "Partners",
                    "Gross Volume",
                    "Commission",
                    "Net Payout",
                    "Status",
                    "Processed",
                    "Actions",
                  ].map((col, i) => (
                    <th
                      key={col}
                      className={`px-2 py-gutter-md whitespace-nowrap ${
                        i === 0 ? "pl-gutter-lg" : ""
                      } ${col === "Actions" ? "pr-gutter-lg text-right" : ""} ${
                        ["Partners", "Gross Volume", "Commission", "Net Payout"].includes(col)
                          ? "text-right"
                          : ""
                      }`}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredBatches.map((b) => (
                  <tr
                    key={b.batchId}
                    onClick={() => setDrawer({ mode: "batch", batchId: b.batchId })}
                    className="hover:bg-surface-subtle/70 transition-colors cursor-pointer"
                  >
                    <td className="pl-gutter-lg pr-2 py-2.5 whitespace-nowrap">
                      <p className="font-label text-label-sm text-on-surface tabular-nums">{b.batchId}</p>
                      <p className="font-label text-label-sm text-primary tabular-nums truncate max-w-36">
                        {b.reference}
                      </p>
                    </td>
                    <td className="px-2 py-2.5 font-body text-body-sm text-on-surface whitespace-nowrap">
                      {b.period}
                    </td>
                    <td className="px-2 py-2.5 text-right font-body text-body-sm text-on-surface tabular-nums">
                      {b.partnerCount}
                    </td>
                    <td className="px-2 py-2.5 text-right font-label text-label-sm text-on-surface tabular-nums">
                      {b.grossAmount > 0 ? formatSettlementAmount(b.grossAmount) : "—"}
                    </td>
                    <td className="px-2 py-2.5 text-right font-body text-body-sm text-primary tabular-nums">
                      {b.commission > 0 ? formatSettlementAmount(b.commission) : "—"}
                    </td>
                    <td className="px-2 py-2.5 text-right font-label text-label-md text-on-surface tabular-nums">
                      {b.netPayout > 0 ? formatSettlementAmount(b.netPayout) : "—"}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">{batchStatusBadge(b.status)}</td>
                    <td className="px-2 py-2.5 whitespace-nowrap font-body text-body-sm text-muted-text tabular-nums">
                      {b.processedDate}
                    </td>
                    <td
                      className="pl-2 pr-gutter-lg py-2.5 whitespace-nowrap text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setDrawer({ mode: "batch", batchId: b.batchId })}
                        className="font-label text-label-sm text-primary hover:underline"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <footer className="px-gutter-lg py-gutter-md border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
            <p className="font-body text-body-sm text-muted-text tabular-nums">
              Showing 1–{filteredBatches.length} of {settlementListTotal.toLocaleString("en-IN")}{" "}
              batches
            </p>
            <nav aria-label="Batches pagination" className="flex items-center gap-gutter-xs">
              <button
                type="button"
                disabled
                className="px-gutter-md py-1 rounded-sm border border-border font-label text-label-md text-muted-text opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                aria-current="page"
                className="px-gutter-md py-1 rounded-sm bg-primary text-on-primary font-label text-label-md"
              >
                1
              </button>
              <button
                type="button"
                className="px-gutter-md py-1 rounded-sm border border-border font-label text-label-md text-on-surface hover:bg-surface-subtle"
              >
                Next
              </button>
            </nav>
          </footer>
        </article>

        <article className="bg-surface border border-border rounded-lg overflow-hidden">
          <header className="p-gutter-lg border-b border-border space-y-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Partner Payout Queue</h2>
              <p className="font-body text-body-sm text-muted-text mt-0.5">
                Current-cycle partner balances ready for transfer or flagged for review.
              </p>
            </div>
            <div role="tablist" aria-label="Partner settlement status" className="flex flex-wrap gap-gutter-xs">
              {partnerTabs.map((tab) => {
                const active = partnerTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPartnerTab(tab.id)}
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
          </header>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-surface-subtle/80 border-b border-border">
                <tr className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                  {[
                    "Partner",
                    "Bookings",
                    "Gross",
                    "Commission",
                    "Net Due",
                    "Bank Account",
                    "Scheduled",
                    "Status",
                    "Actions",
                  ].map((col, i) => (
                    <th
                      key={col}
                      className={`px-2 py-gutter-md whitespace-nowrap ${
                        i === 0 ? "pl-gutter-lg" : ""
                      } ${col === "Actions" ? "pr-gutter-lg text-right" : ""} ${
                        ["Bookings", "Gross", "Commission", "Net Due"].includes(col) ? "text-right" : ""
                      }`}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPartners.map((p) => (
                  <tr
                    key={p.partnerId}
                    onClick={() => setDrawer({ mode: "partner", partnerId: p.partnerId })}
                    className="hover:bg-surface-subtle/70 transition-colors cursor-pointer"
                  >
                    <td className="pl-gutter-lg pr-2 py-2.5">
                      <p className="font-label text-label-md text-on-surface max-w-44 truncate">{p.partner}</p>
                      <p className="font-body text-body-sm text-muted-text tabular-nums">
                        {p.partnerId} · {p.city}
                      </p>
                    </td>
                    <td className="px-2 py-2.5 text-right font-body text-body-sm text-on-surface tabular-nums">
                      {p.bookingsInPeriod}
                    </td>
                    <td className="px-2 py-2.5 text-right font-label text-label-md text-on-surface tabular-nums">
                      {p.grossAmount > 0 ? formatSettlementAmount(p.grossAmount) : "—"}
                    </td>
                    <td className="px-2 py-2.5 text-right font-body text-body-sm text-primary tabular-nums">
                      {p.commission > 0 ? formatSettlementAmount(p.commission) : "—"}
                    </td>
                    <td className="px-2 py-2.5 text-right font-label text-label-md text-on-surface tabular-nums">
                      {p.netDue > 0 ? formatSettlementAmount(p.netDue) : "—"}
                    </td>
                    <td className="px-2 py-2.5 font-body text-body-sm text-on-surface whitespace-nowrap">
                      {p.bankAccount}
                    </td>
                    <td className="px-2 py-2.5 font-body text-body-sm text-muted-text whitespace-nowrap tabular-nums">
                      {p.scheduledDate}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">{partnerStatusBadge(p.status)}</td>
                    <td
                      className="pl-2 pr-gutter-lg py-2.5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setDrawer({ mode: "partner", partnerId: p.partnerId })}
                        className="font-label text-label-md text-primary hover:underline"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>

      {drawer ? (
        <SettlementDrawer batch={activeBatch} partner={activePartner} onClose={() => setDrawer(null)} />
      ) : null}
    </>
  );
}

function SettlementDrawer({
  batch,
  partner,
  onClose,
}: {
  batch: SettlementBatch | null;
  partner: PartnerSettlementRow | null;
  onClose: () => void;
}) {
  const title = batch ? `Batch ${batch.batchId}` : (partner?.partner ?? "");
  const subtitle = batch
    ? batch.period
    : partner
      ? `${partner.partnerId} · ${partner.city}`
      : "";

  return (
    <>
      <button
        type="button"
        aria-label="Close panel backdrop"
        className="fixed inset-0 z-40 bg-on-background/30"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal
        aria-labelledby="settlement-drawer-title"
        className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-surface border-l border-border flex flex-col shadow-lg"
      >
        <header className="p-gutter-xl border-b border-border flex items-start justify-between gap-gutter-md">
          <div className="min-w-0">
            <h2 id="settlement-drawer-title" className="font-headline text-headline-md text-on-surface truncate">
              {title}
            </h2>
            <p className="font-body text-body-sm text-muted-text mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settlement details"
            className="p-1.5 rounded-sm border border-border text-muted-text hover:text-on-surface"
          >
            <X className="w-4 h-4" />
          </button>
        </header>
        <div className="flex flex-wrap gap-gutter-sm px-gutter-xl py-gutter-md border-b border-border">
          <Button variant="secondary" className="text-label-md py-1.5">
            <Copy className="w-4 h-4" aria-hidden />
            Copy Reference
          </Button>
          {partner ? (
            <Link
              href={`/partners/${partner.partnerId}`}
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-sm border border-border font-label text-label-md text-primary hover:bg-primary-tint"
            >
              View Partner
            </Link>
          ) : null}
          {batch?.status === "Failed" ? (
            <Button variant="primary" className="text-label-md py-1.5">
              Retry Transfer
            </Button>
          ) : null}
        </div>
        <div className="flex-1 overflow-y-auto p-gutter-xl space-y-gutter-lg">
          {batch ? <BatchDrawerBody batch={batch} /> : null}
          {partner ? <PartnerDrawerBody partner={partner} /> : null}
        </div>
      </aside>
    </>
  );
}

function BatchDrawerBody({ batch }: { batch: SettlementBatch }) {
  return (
    <>
      <div className="flex items-center justify-between p-gutter-md rounded-md bg-surface-subtle border border-border">
        <span className="font-label text-label-md text-muted-text">Batch Status</span>
        {batchStatusBadge(batch.status)}
      </div>
      <DrawerSection title="Payout Summary">
        <SplitRow label="Settlement Period" value={batch.period} />
        <SplitRow label="Partners Included" value={String(batch.partnerCount)} />
        <SplitRow label="Gross Booking Volume" value={formatSettlementAmount(batch.grossAmount)} />
        <SplitRow
          label="Platform Commission (2.5%)"
          value={formatSettlementAmount(batch.commission)}
          valueClass="text-primary"
        />
        <SplitRow label="Net Partner Payout" value={formatSettlementAmount(batch.netPayout)} emphasis />
      </DrawerSection>
      <DrawerSection title="Bank & References">
        <SplitRow label="Payout Reference" value={batch.reference} mono />
        <SplitRow label="Bank UTR" value={batch.bankRef} mono />
        <SplitRow label="Processed On" value={batch.processedDate} />
      </DrawerSection>
    </>
  );
}

function PartnerDrawerBody({ partner }: { partner: PartnerSettlementRow }) {
  return (
    <>
      <div className="flex items-center justify-between p-gutter-md rounded-md bg-surface-subtle border border-border">
        <span className="font-label text-label-md text-muted-text">Payout Status</span>
        {partnerStatusBadge(partner.status)}
      </div>
      {partner.holdReason ? (
        <p className="font-body text-body-sm text-amber-accent bg-amber-surface border border-amber-border rounded-md p-gutter-md">
          On hold: {partner.holdReason}
        </p>
      ) : null}
      <DrawerSection title="Current Cycle Earnings">
        <SplitRow label="Bookings in Period" value={String(partner.bookingsInPeriod)} />
        <SplitRow label="Gross Revenue" value={formatSettlementAmount(partner.grossAmount)} />
        <SplitRow
          label="Commission (2.5%)"
          value={formatSettlementAmount(partner.commission)}
          valueClass="text-primary"
        />
        <SplitRow label="Net Amount Due" value={formatSettlementAmount(partner.netDue)} emphasis />
      </DrawerSection>
      <DrawerSection title="Payout Details">
        <SplitRow label="Bank Account" value={partner.bankAccount} />
        <SplitRow label="Scheduled Transfer" value={partner.scheduledDate} />
        <SplitRow label="Partner ID" value={partner.partnerId} valueClass="text-primary" />
      </DrawerSection>
    </>
  );
}

function DrawerSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="bg-surface border border-border rounded-lg p-gutter-lg space-y-2 font-body text-body-sm">
      <h3 className="font-title text-title-sm text-on-surface pb-1 border-b border-border">{title}</h3>
      {children}
    </section>
  );
}

function SplitRow({
  label,
  value,
  valueClass,
  emphasis,
  mono,
}: {
  label: string;
  value: string;
  valueClass?: string;
  emphasis?: boolean;
  mono?: boolean;
}) {
  return (
    <div className={`flex justify-between gap-4 ${emphasis ? "pt-2 border-t border-border" : ""}`}>
      <span className={emphasis ? "font-label text-label-md text-on-surface" : "text-muted-text"}>
        {label}
      </span>
      <span
        className={`tabular-nums text-right ${
          emphasis
            ? "font-headline text-title-sm text-on-surface"
            : mono
              ? "font-label text-label-sm text-on-surface"
              : `font-label text-label-md text-on-surface ${valueClass ?? ""}`
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function KpiCard({
  label,
  value,
  footnote,
  icon: Icon,
  tint,
}: {
  label: string;
  value: string;
  footnote: string;
  icon: import("react").ComponentType<{ className?: string }>;
  tint?: "primary" | "amber";
}) {
  return (
    <article
      className={`rounded-lg border p-gutter-lg flex flex-col justify-between gap-gutter-xs transition-colors ${
        tint === "primary"
          ? "bg-primary-tint/50 border-border"
          : tint === "amber"
            ? "bg-amber-surface border-amber-border"
            : "bg-surface border-border hover:border-border-strong"
      }`}
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <span className="font-label text-label-md font-medium text-muted-text">{label}</span>
        <span className="w-7 h-7 rounded-sm flex items-center justify-center bg-surface-subtle text-primary">
          <Icon className="w-4 h-4" aria-hidden />
        </span>
      </div>
      <div>
        <p className="font-display text-display-md-mobile text-on-surface tabular-nums">{value}</p>
        <p className="font-body text-body-sm text-muted-text mt-0.5 flex items-center gap-1">
          {footnote.includes("completed") || footnote.includes("Paid") ? (
            <TrendingUp className="w-3.5 h-3.5 text-secondary" aria-hidden />
          ) : footnote.includes("awaiting") || footnote.includes("hold") ? (
            <ArrowDownRight className="w-3.5 h-3.5 text-amber-accent" aria-hidden />
          ) : footnote.includes("cycle") ? (
            <Wallet className="w-3.5 h-3.5 text-muted-text" aria-hidden />
          ) : null}
          {footnote}
        </p>
      </div>
    </article>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  allLabel: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className="rounded-sm border border-border bg-surface px-2.5 py-1.5 text-body-sm font-body text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt === "All" ? allLabel : opt}
        </option>
      ))}
    </select>
  );
}