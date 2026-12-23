"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowDownRight,
  Banknote,
  Clock,
  Copy,
  Download,
  IndianRupee,
  Search,
  TrendingUp,
  Users,
  Wallet,
  X,
} from "lucide-react";
import {
  type PartnerPaymentRow,
  type PaymentTxn,
  type PaymentTxnStatus,
  partnerPayments,
  paymentKpis,
  paymentTransactions,
  revenueBreakdown,
  formatPaymentAmount,
  transactionListTotal,
} from "@/lib/payments-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type TxnTab = "All" | PaymentTxnStatus;
type PartnerTab = "All" | "Paid" | "Pending";

type DrawerState =
  | { mode: "txn"; txnId: string }
  | { mode: "partner"; partnerId: string }
  | null;

const txnTabs: { id: TxnTab; label: string }[] = [
  { id: "All", label: "All Payments" },
  { id: "Successful", label: "Successful" },
  { id: "Pending", label: "Pending" },
  { id: "Failed", label: "Failed" },
];

const partnerTabs: { id: PartnerTab; label: string }[] = [
  { id: "All", label: "All Partners" },
  { id: "Paid", label: "Paid" },
  { id: "Pending", label: "Pending" },
];

function txnStatusBadge(status: PaymentTxnStatus | PartnerPaymentRow["status"]) {
  if (status === "Successful" || status === "Paid") {
    return (
      <Badge variant="success" dot>
        {status}
      </Badge>
    );
  }
  if (status === "Pending") {
    return (
      <Badge variant="warning" dot>
        Pending
      </Badge>
    );
  }
  return (
    <Badge variant="error" dot>
      Failed
    </Badge>
  );
}

export function PaymentsEarnings() {
  const [txnTab, setTxnTab] = useState<TxnTab>("All");
  const [partnerTab, setPartnerTab] = useState<PartnerTab>("All");
  const [txnSearch, setTxnSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [chartRange, setChartRange] = useState("30 Days");

  const filteredTxns = useMemo(() => {
    return paymentTransactions.filter((t) => {
      if (txnTab !== "All" && t.status !== txnTab) return false;
      if (methodFilter !== "All" && t.method !== methodFilter) return false;
      if (dateFilter !== "All" && t.date !== dateFilter) return false;
      if (statusFilter !== "All" && t.status !== statusFilter) return false;
      if (!txnSearch.trim()) return true;
      const q = txnSearch.toLowerCase();
      return (
        t.txnId.toLowerCase().includes(q) ||
        t.bookingId.toLowerCase().includes(q) ||
        t.customer.toLowerCase().includes(q) ||
        t.partner.toLowerCase().includes(q)
      );
    });
  }, [txnTab, txnSearch, methodFilter, dateFilter, statusFilter]);

  const filteredPartners = useMemo(() => {
    return partnerPayments.filter((p) => partnerTab === "All" || p.status === partnerTab);
  }, [partnerTab]);

  const activeTxn = drawer?.mode === "txn"
    ? paymentTransactions.find((t) => t.txnId === drawer.txnId) ?? paymentTransactions[0]!
    : null;
  const activePartner = drawer?.mode === "partner"
    ? partnerPayments.find((p) => p.partnerId === drawer.partnerId) ?? partnerPayments[0]!
    : null;

  return (
  <>
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl pb-section">
      <section
        aria-label="Payments header"
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-lg"
      >
        <div>
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
            Payments & Earnings
          </h1>
          <p className="font-body text-body-md text-muted-text mt-gutter-xs">
            Monitor platform revenue, partner payments and transaction activity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-md">
          <select
            defaultValue="dec"
            aria-label="Statement period"
            className="py-1.5 pl-3 pr-8 rounded-sm bg-surface border border-border font-label text-label-md text-on-surface focus:outline-none focus:border-primary"
          >
            <option value="dec">Dec 2026</option>
            <option value="nov">Nov 2026</option>
            <option value="oct">Oct 2026</option>
          </select>
          <Button variant="secondary" className="py-gutter-sm text-label-lg">
            <Download className="w-4 h-4 text-primary" aria-hidden />
            Export Report
          </Button>
        </div>
      </section>

      <section
        aria-label="Payment KPIs"
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md"
      >
        <KpiCard
          label="Platform Earnings"
          value={paymentKpis.platformEarnings.value}
          footnote={paymentKpis.platformEarnings.footnote}
          icon={TrendingUp}
        />
        <KpiCard
          label="Transaction Volume"
          value={paymentKpis.transactionVolume.value}
          footnote={paymentKpis.transactionVolume.footnote}
          icon={IndianRupee}
        />
        <KpiCard
          label="Platform Commission"
          value={paymentKpis.platformCommission.value}
          footnote={paymentKpis.platformCommission.footnote}
          icon={Banknote}
          tint="primary"
        />
        <KpiCard
          label="Partner Earnings"
          value={paymentKpis.partnerEarnings.value}
          footnote={paymentKpis.partnerEarnings.footnote}
          icon={Users}
        />
        <KpiCard
          label="Payments Received"
          value={paymentKpis.paymentsReceived.value}
          footnote={paymentKpis.paymentsReceived.footnote}
          icon={Wallet}
        />
        <KpiCard
          label="Pending Partner Pay"
          value={paymentKpis.pendingPartnerPay.value}
          footnote={paymentKpis.pendingPartnerPay.footnote}
          icon={Clock}
          tint="amber"
        />
      </section>

      <section className="grid lg:grid-cols-12 gap-gutter-lg">
        <article className="lg:col-span-8 bg-surface border border-border rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Earnings Overview</h2>
              <p className="font-body text-body-sm text-muted-text mt-0.5">
                Track platform earnings and transaction volume over time.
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
          <div className="flex flex-wrap items-center justify-between gap-gutter-md text-label-sm">
            <div className="flex flex-wrap gap-gutter-lg font-label text-label-md">
              <span className="inline-flex items-center gap-2 text-on-surface">
                <span className="w-3 h-0.5 bg-primary inline-block rounded-full" aria-hidden />
                Total Transaction Volume
              </span>
              <span className="inline-flex items-center gap-2 text-on-surface">
                <span className="w-3 h-0.5 bg-secondary inline-block rounded-full" aria-hidden />
                Platform Earnings
              </span>
            </div>
            <span className="px-2.5 py-1 rounded-xs bg-surface-subtle border border-border font-label text-label-sm text-on-surface tabular-nums">
              22 Dec: Volume ₹2,48,000 · Platform ₹64,200
            </span>
          </div>
          <EarningsChart />
        </article>

        <article className="lg:col-span-4 bg-surface border border-border rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">Revenue Breakdown</h2>
            <p className="font-body text-body-sm text-muted-text mt-0.5">
              Gross volume split between partner share and platform commission.
            </p>
          </div>
          <div className="space-y-gutter-md">
            <p className="font-label text-label-md text-muted-text">Total Transaction Value</p>
            <p className="font-display text-display-md-mobile text-on-surface tabular-nums">
              {revenueBreakdown.totalVolume}
            </p>
            <div className="h-2 rounded-full overflow-hidden flex bg-surface-subtle border border-border">
              <span
                className="bg-primary h-full"
                style={{ width: `${revenueBreakdown.partnerSharePct}%` }}
                title="Partner share"
              />
              <span
                className="bg-accent-lime h-full border-l border-primary"
                style={{ width: `${revenueBreakdown.feePct}%` }}
                title="Platform fee"
              />
            </div>
            <div className="flex justify-between font-label text-label-sm text-muted-text">
              <span>Partner Share ({revenueBreakdown.partnerSharePct}%)</span>
              <span>Fee ({revenueBreakdown.feePct}%)</span>
            </div>
          </div>
          <div className="space-y-gutter-lg">
            <BreakdownRow
              title="Partner Earnings"
              subtitle={`Net partner share (${revenueBreakdown.partnerSharePct}%)`}
              value={revenueBreakdown.partnerEarnings}
              dotClass="bg-accent-lime border border-primary"
            />
            <BreakdownRow
              title="Platform Commission (2.5%)"
              subtitle="Sportivad service fee revenue"
              value={revenueBreakdown.platformCommission}
              dotClass="bg-primary"
            />
          </div>
        </article>
      </section>

      <article className="bg-surface border border-border rounded-lg overflow-hidden">
        <header className="p-gutter-lg border-b border-border space-y-gutter-md">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Payment Transactions</h2>
              <p className="font-body text-body-sm text-muted-text mt-0.5">
                All incoming customer booking payments processed via Razorpay.
              </p>
            </div>
          </div>
          <div
            role="tablist"
            aria-label="Transaction status"
            className="flex flex-wrap gap-gutter-xs border-b border-border pb-gutter-sm"
          >
            {txnTabs.map((tab) => {
              const active = txnTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTxnTab(tab.id)}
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
                value={txnSearch}
                onChange={(e) => setTxnSearch(e.target.value)}
                placeholder="Search transaction, booking, customer or partner..."
                aria-label="Search transactions"
                className="w-full pl-8 pr-3 py-1.5 rounded-sm bg-surface border border-border text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <FilterSelect
              label="Method"
              value={methodFilter}
              onChange={setMethodFilter}
              options={["All", "UPI", "Card", "Net Banking"]}
              allLabel="All Methods"
            />
            <FilterSelect
              label="Date"
              value={dateFilter}
              onChange={setDateFilter}
              options={["All", "22 Dec 2026", "21 Dec 2026"]}
              allLabel="All Dates"
            />
            <FilterSelect
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={["All", "Successful", "Pending", "Failed"]}
              allLabel="All Statuses"
            />
          </div>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left">
            <thead className="bg-surface-subtle/80 border-b border-border">
              <tr className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                {[
                  "Transaction",
                  "Customer",
                  "Partner",
                  "Booking Amt",
                  "Platform Fee",
                  "Partner Amt",
                  "Method & Date",
                  "Status",
                  "Actions",
                ].map((col, i) => (
                  <th
                    key={col}
                    className={`px-2 py-gutter-md whitespace-nowrap ${
                      i === 0 ? "pl-gutter-lg" : ""
                    } ${col === "Actions" ? "pr-gutter-lg text-right" : ""} ${
                      ["Booking Amt", "Platform Fee", "Partner Amt"].includes(col) ? "text-right" : ""
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredTxns.map((t) => (
                <tr
                  key={t.txnId}
                  onClick={() => setDrawer({ mode: "txn", txnId: t.txnId })}
                  className="hover:bg-surface-subtle/70 transition-colors cursor-pointer"
                >
                  <td className="pl-gutter-lg pr-2 py-2.5 whitespace-nowrap">
                    <p className="font-label text-label-sm text-on-surface tabular-nums">{t.txnId}</p>
                    <p className="font-label text-label-sm text-primary tabular-nums">{t.bookingId}</p>
                  </td>
                  <td className="px-2 py-2.5">
                    <span className="block max-w-28 font-body text-body-sm text-on-surface truncate">
                      {t.customer}
                    </span>
                  </td>
                  <td className="px-2 py-2.5">
                    <span className="block max-w-32 font-body text-body-sm text-on-surface truncate">
                      {t.partner}
                    </span>
                  </td>
                  <td className="px-2 py-2.5 whitespace-nowrap text-right font-label text-label-sm text-on-surface tabular-nums">
                    {formatPaymentAmount(t.amount)}
                  </td>
                  <td className="px-2 py-2.5 whitespace-nowrap text-right font-body text-body-sm text-primary tabular-nums">
                    {formatPaymentAmount(t.fee)}
                  </td>
                  <td className="px-2 py-2.5 whitespace-nowrap text-right font-label text-label-sm text-on-surface tabular-nums">
                    {formatPaymentAmount(t.partnerAmount)}
                  </td>
                  <td className="px-2 py-2.5 whitespace-nowrap">
                    <p className="font-body text-body-sm text-on-surface">{t.method}</p>
                    <p className="font-body text-body-sm text-muted-text tabular-nums">{t.date}</p>
                  </td>
                  <td className="px-2 py-2.5 whitespace-nowrap">{txnStatusBadge(t.status)}</td>
                  <td
                    className="pl-2 pr-gutter-lg py-2.5 whitespace-nowrap text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setDrawer({ mode: "txn", txnId: t.txnId })}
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
            Showing 1–{filteredTxns.length} of {transactionListTotal.toLocaleString("en-IN")} transactions
          </p>
          <nav aria-label="Transactions pagination" className="flex items-center gap-gutter-xs">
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
              2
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
            <h2 className="font-headline text-headline-md text-on-surface">Partner Payments</h2>
            <p className="font-body text-body-sm text-muted-text mt-0.5">
              Track partner earnings and payout status.
            </p>
          </div>
          <div role="tablist" aria-label="Partner payout status" className="flex flex-wrap gap-gutter-xs">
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
          <table className="w-full min-w-[880px] text-left">
            <thead className="bg-surface-subtle/80 border-b border-border">
              <tr className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                {[
                  "Partner Name",
                  "Bookings",
                  "Gross Revenue",
                  "Commission",
                  "Net Earnings",
                  "Status",
                  "Last Payment",
                  "Actions",
                ].map((col, i) => (
                  <th
                    key={col}
                    className={`px-2 py-gutter-md whitespace-nowrap ${
                      i === 0 ? "pl-gutter-lg" : ""
                    } ${col === "Actions" ? "pr-gutter-lg text-right" : ""} ${
                      ["Bookings", "Gross Revenue", "Commission", "Net Earnings"].includes(col)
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
                    {p.bookings}
                  </td>
                  <td className="px-2 py-2.5 text-right font-label text-label-md text-on-surface tabular-nums">
                    {formatPaymentAmount(p.gross)}
                  </td>
                  <td className="px-2 py-2.5 text-right font-body text-body-sm text-primary tabular-nums">
                    {formatPaymentAmount(p.commission)}
                  </td>
                  <td className="px-2 py-2.5 text-right font-label text-label-md text-on-surface tabular-nums">
                    {formatPaymentAmount(p.net)}
                  </td>
                  <td className="px-2 py-2.5 whitespace-nowrap">{txnStatusBadge(p.status)}</td>
                  <td className="px-2 py-2.5 whitespace-nowrap font-body text-body-sm text-muted-text tabular-nums">
                    {p.lastPayment}
                  </td>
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
      <PaymentDrawer
        txn={activeTxn}
        partner={activePartner}
        onClose={() => setDrawer(null)}
      />
    ) : null}
  </>
  );
}

function EarningsChart() {
  return (
    <svg
      viewBox="0 0 640 190"
      className="w-full h-48"
      role="img"
      aria-label="Platform earnings and transaction volume line chart"
    >
      <line x1="42" y1="20" x2="628" y2="20" stroke="#E8ECE8" strokeDasharray="3 3" />
      <line x1="42" y1="60" x2="628" y2="60" stroke="#E8ECE8" strokeDasharray="3 3" />
      <line x1="42" y1="100" x2="628" y2="100" stroke="#E8ECE8" strokeDasharray="3 3" />
      <line x1="42" y1="140" x2="628" y2="140" stroke="#E8ECE8" />
      <text x={2} y={24} fill="#57615A" fontSize={10} fontFamily="Inter, sans-serif">
        ₹3.0L
      </text>
      <text x={2} y={64} fill="#57615A" fontSize={10} fontFamily="Inter, sans-serif">
        ₹2.0L
      </text>
      <text x={2} y={104} fill="#57615A" fontSize={10} fontFamily="Inter, sans-serif">
        ₹1.0L
      </text>
      <text x={12} y={144} fill="#57615A" fontSize={10} fontFamily="Inter, sans-serif">
        ₹0
      </text>
      <polyline
        points="56,110 138,94 220,102 302,76 384,68 466,54 548,44 620,34"
        fill="none"
        stroke="#153D2E"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="56,128 138,122 220,124 302,114 384,110 466,104 548,98 620,92"
        fill="none"
        stroke="#245B43"
        strokeWidth={2}
        strokeDasharray="5 3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="548" y1="20" x2="548" y2="140" stroke="#D4DBD5" strokeDasharray="2 2" />
      <circle cx="548" cy="44" r="4" fill="#153D2E" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="548" cy="98" r="4" fill="#B8F36B" stroke="#153D2E" strokeWidth="1.5" />
      {[
        ["01 Dec", 44],
        ["05 Dec", 126],
        ["09 Dec", 208],
        ["13 Dec", 290],
        ["17 Dec", 372],
        ["20 Dec", 454],
        ["22 Dec", 536],
        ["23 Dec", 602],
      ].map(([label, x]) => (
        <text
          key={label as string}
          x={x as number}
          y={164}
          fill={label === "22 Dec" ? "#17231D" : "#57615A"}
          fontWeight={label === "22 Dec" ? 600 : 400}
          fontSize={10}
          fontFamily="Inter, sans-serif"
        >
          {label}
        </text>
      ))}
    </svg>
  );
}

function PaymentDrawer({
  txn,
  partner,
  onClose,
}: {
  txn: PaymentTxn | null;
  partner: PartnerPaymentRow | null;
  onClose: () => void;
}) {
  const title = txn ? `Transaction ${txn.txnId}` : partner?.partner ?? "";
  const subtitle = txn ? txn.timestamp : partner ? `${partner.partnerId} · ${partner.city}` : "";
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
        aria-labelledby="payment-drawer-title"
        className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-surface border-l border-border flex flex-col shadow-lg"
      >
        <header className="p-gutter-xl border-b border-border flex items-start justify-between gap-gutter-md">
          <div className="min-w-0">
            <h2 id="payment-drawer-title" className="font-headline text-headline-md text-on-surface truncate">
              {title}
            </h2>
            <p className="font-body text-body-sm text-muted-text mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment details"
            className="p-1.5 rounded-sm border border-border text-muted-text hover:text-on-surface"
          >
            <X className="w-4 h-4" />
          </button>
        </header>
        <div className="flex flex-wrap gap-gutter-sm px-gutter-xl py-gutter-md border-b border-border">
          <Button variant="secondary" className="text-label-md py-1.5">
            <Copy className="w-4 h-4" aria-hidden />
            Copy ID
          </Button>
          {txn ? (
            <Link
              href="/bookings"
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-sm border border-border font-label text-label-md text-primary hover:bg-primary-tint"
            >
              View Booking
            </Link>
          ) : partner ? (
            <Link
              href={`/partners/${partner.partnerId}`}
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-sm border border-border font-label text-label-md text-primary hover:bg-primary-tint"
            >
              View Partner
            </Link>
          ) : null}
        </div>
        <div className="flex-1 overflow-y-auto p-gutter-xl space-y-gutter-lg">
          {txn ? <TxnDrawerBody txn={txn} /> : null}
          {partner ? <PartnerDrawerBody partner={partner} /> : null}
        </div>
      </aside>
    </>
  );
}

function TxnDrawerBody({ txn }: { txn: PaymentTxn }) {
  return (
    <>
      <div className="flex items-center justify-between p-gutter-md rounded-md bg-surface-subtle border border-border">
        <span className="font-label text-label-md text-muted-text">Payment Status</span>
        {txnStatusBadge(txn.status)}
      </div>
      <DrawerSection title="Earnings Split">
        <SplitRow label="Booking Amount" value={formatPaymentAmount(txn.amount)} />
        <SplitRow
          label="Platform Commission (2.5%)"
          value={formatPaymentAmount(txn.fee)}
          valueClass="text-primary"
        />
        <SplitRow
          label="Partner Earnings"
          value={formatPaymentAmount(txn.partnerAmount)}
          emphasis
        />
      </DrawerSection>
      <DrawerSection title="Booking & Parties">
        <SplitRow label="Booking ID" value={txn.bookingId} valueClass="text-primary" />
        <SplitRow label="Listing" value={txn.listing} />
        <SplitRow label="Customer" value={txn.customer} />
        <SplitRow label="Partner" value={txn.partner} />
      </DrawerSection>
      <DrawerSection title="Gateway Details">
        <SplitRow label="Payment Gateway" value="Razorpay" />
        <SplitRow label="Payment Method" value={txn.method} />
        <SplitRow label="Razorpay Payment ID" value={txn.rzpPayment} mono />
        <SplitRow label="Razorpay Order ID" value={txn.rzpOrder} mono />
      </DrawerSection>
    </>
  );
}

function PartnerDrawerBody({ partner }: { partner: PartnerPaymentRow }) {
  return (
    <>
      <div className="flex items-center justify-between p-gutter-md rounded-md bg-surface-subtle border border-border">
        <span className="font-label text-label-md text-muted-text">Payment Status</span>
        {txnStatusBadge(partner.status)}
      </div>
      <DrawerSection title="Partner Revenue Summary">
        <SplitRow label="Total Bookings" value={String(partner.bookings)} />
        <SplitRow label="Total Booking Revenue" value={formatPaymentAmount(partner.gross)} />
        <SplitRow
          label="Commission Deduction (2.5%)"
          value={`-${formatPaymentAmount(partner.commission)}`}
          valueClass="text-primary"
        />
        <SplitRow label="Net Partner Earnings" value={formatPaymentAmount(partner.net)} emphasis />
      </DrawerSection>
      <DrawerSection title="Payment Reference">
        <SplitRow label="Payout Reference" value={partner.reference} mono />
        <SplitRow label="Last Payment Date" value={partner.lastPayment} />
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
          {footnote.includes("+") ? (
            <TrendingUp className="w-3.5 h-3.5 text-secondary" aria-hidden />
          ) : footnote.includes("pending") ? (
            <ArrowDownRight className="w-3.5 h-3.5 text-amber-accent" aria-hidden />
          ) : null}
          {footnote}
        </p>
      </div>
    </article>
  );
}

function BreakdownRow({
  title,
  subtitle,
  value,
  dotClass,
}: {
  title: string;
  subtitle: string;
  value: string;
  dotClass: string;
}) {
  return (
    <div className="flex items-start justify-between gap-gutter-md">
      <div className="flex gap-gutter-sm min-w-0">
        <span className={`w-2.5 h-2.5 rounded-xs shrink-0 mt-1.5 ${dotClass}`} aria-hidden />
        <div>
          <p className="font-label text-label-md text-on-surface">{title}</p>
          <p className="font-body text-body-sm text-muted-text">{subtitle}</p>
        </div>
      </div>
      <p className="font-headline text-headline-sm text-on-surface tabular-nums shrink-0">{value}</p>
    </div>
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
