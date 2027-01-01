"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Ban,
  Copy,
  Download,
  Mail,
  MapPin,
  Phone,
  Calendar,
  Clock,
} from "lucide-react";
import type { CustomerDetail, CustomerDetailTab } from "@/lib/customer-detail-data";
import { formatCustomerSpend } from "@/lib/customer-detail-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const tabs: { id: CustomerDetailTab; label: string; badgeKey?: keyof CustomerDetail | "wishlistCount" }[] = [
  { id: "overview", label: "Overview" },
  { id: "bookings", label: "Bookings", badgeKey: "bookingListTotal" },
  { id: "payments", label: "Payments" },
  { id: "wishlist", label: "Wishlist", badgeKey: "wishlistCount" },
  { id: "co-player", label: "Co-Player Activity" },
  { id: "activity", label: "Account Activity" },
];

function statusBadge(status: CustomerDetail["customer"]["status"]) {
  switch (status) {
    case "Active":
      return (
        <Badge variant="success" dot>
          Active
        </Badge>
      );
    case "Inactive":
      return <Badge variant="neutral">Inactive</Badge>;
    default:
      return (
        <Badge variant="error" dot>
          Suspended
        </Badge>
      );
  }
}

function bookingStatusBadge(status: CustomerDetail["recentBookings"][0]["status"]) {
  switch (status) {
    case "Completed":
      return (
        <Badge variant="success" dot>
          Completed
        </Badge>
      );
    case "Cancelled":
      return (
        <Badge variant="error" dot>
          Cancelled
        </Badge>
      );
    case "Checked In":
      return (
        <Badge variant="lime" dot>
          Checked In
        </Badge>
      );
    default:
      return (
        <Badge variant="primary" dot>
          Upcoming
        </Badge>
      );
  }
}

export function CustomerDetailView({
  detail,
  source = "mock",
}: {
  detail: CustomerDetail;
  source?: "api" | "mock";
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<CustomerDetailTab>("overview");
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const { customer } = detail;

  const isSuspended = customer.status === "Suspended";
  const canSuspend = source === "api" && !isSuspended;

  async function handleSuspend() {
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/customers/${encodeURIComponent(customer.id)}/suspend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: suspendReason.trim() || undefined }),
      });
      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        throw new Error(payload?.error ?? "Failed to suspend customer");
      }
      setSuspendOpen(false);
      setSuspendReason("");
      router.refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Failed to suspend customer");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReactivate() {
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(
        `/api/admin/customers/${encodeURIComponent(customer.id)}/reactivate`,
        { method: "POST" }
      );
      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        throw new Error(payload?.error ?? "Failed to reactivate customer");
      }
      router.refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Failed to reactivate customer");
    } finally {
      setActionLoading(false);
    }
  }

  function tabBadge(tab: (typeof tabs)[0]) {
    if (tab.id === "bookings") return String(detail.bookingListTotal);
    if (tab.id === "wishlist") return String(detail.wishlist.length);
    return null;
  }

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl mx-auto space-y-gutter-xl pb-section">
      <Link
        href="/customers"
        className="inline-flex items-center gap-gutter-sm font-label text-label-lg text-muted-text hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden />
        Back to Customers
      </Link>

      {source === "mock" ? (
        <p className="font-label text-label-sm text-amber-accent">
          Showing mock customer detail — sign in with a configured API for live data.
        </p>
      ) : null}

      <section className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-gutter-xl border-b border-border space-y-gutter-lg">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-gutter-lg">
            <div className="flex items-start gap-gutter-lg min-w-0">
              <span className="w-16 h-16 rounded-lg bg-primary-tint text-primary font-headline text-headline-md flex items-center justify-center shrink-0">
                {customer.initials}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
                    {customer.name}
                  </h1>
                  {detail.verified ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-tint text-on-primary-tint font-label text-label-sm">
                      <BadgeCheck className="w-3.5 h-3.5 text-primary" aria-hidden />
                      Verified
                    </span>
                  ) : null}
                  {statusBadge(customer.status)}
                </div>
                <p className="font-label text-label-lg text-primary tabular-nums mt-0.5">{customer.id}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-body text-body-sm text-muted-text mt-gutter-sm">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Phone className="w-3.5 h-3.5" aria-hidden />
                    {detail.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" aria-hidden />
                    {detail.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" aria-hidden />
                    {customer.city}, {detail.state}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" aria-hidden />
                    {detail.joinedLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Clock className="w-3.5 h-3.5" aria-hidden />
                    {detail.lastActiveLabel}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-stretch lg:items-end gap-gutter-sm shrink-0">
              {actionError ? (
                <p className="font-label text-label-sm text-danger-accent max-w-sm text-right">
                  {actionError}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-gutter-sm">
                {canSuspend ? (
                  <Button
                    type="button"
                    variant="secondary"
                    className="text-danger-accent bg-danger-bg/30 border-danger-accent/30 text-label-md"
                    disabled={actionLoading}
                    onClick={() => {
                      setActionError(null);
                      setSuspendOpen(true);
                    }}
                  >
                    <Ban className="w-4 h-4" aria-hidden />
                    Suspend Account
                  </Button>
                ) : null}
                {source === "api" && isSuspended ? (
                  <Button
                    type="button"
                    variant="primary"
                    className="text-label-md"
                    disabled={actionLoading}
                    onClick={() => void handleReactivate()}
                  >
                    Reactivate Account
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-gutter-sm">
            <Button variant="secondary" className="text-label-md py-1.5">
              <Copy className="w-4 h-4" aria-hidden />
              Copy Customer ID
            </Button>
            <Button variant="secondary" className="text-label-md py-1.5">
              <Download className="w-4 h-4" aria-hidden />
              Export Activity CSV
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 divide-x divide-y lg:divide-y-0 divide-border border-b border-border">
          <QuickStat label="Total Bookings" value={String(customer.bookings)} footnote="Lifetime bookings" />
          <QuickStat
            label="Completed Bookings"
            value={String(detail.completedBookings)}
            footnote="Successfully completed"
          />
          <QuickStat
            label="Cancelled Bookings"
            value={String(detail.cancelledBookings)}
            footnote="Cancelled bookings"
          />
          <QuickStat
            label="Total Spent"
            value={formatCustomerSpend(customer.spent)}
            footnote="Lifetime spending"
            highlight
          />
          <QuickStat
            label="Average Booking Value"
            value={detail.averageBookingValue}
            footnote="Per booking"
          />
        </div>

        <div
          role="tablist"
          aria-label="Customer sections"
          className="px-gutter-xl flex gap-gutter-lg overflow-x-auto border-b border-border"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const badge = tabBadge(tab);
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-gutter-md border-b-2 font-label text-label-lg whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-text hover:text-on-surface"
                }`}
              >
                {tab.label}
                {badge ? (
                  <span className="px-1.5 py-0.5 rounded-xs bg-surface-subtle text-muted-text font-label text-label-sm tabular-nums">
                    {badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="p-gutter-xl">
          {activeTab === "overview" ? <OverviewPanel detail={detail} onTab={setActiveTab} /> : null}
          {activeTab === "bookings" ? <BookingsPanel detail={detail} /> : null}
          {activeTab === "payments" ? <PaymentsPanel detail={detail} /> : null}
          {activeTab === "wishlist" ? <WishlistPanel detail={detail} /> : null}
          {activeTab === "co-player" ? <CoPlayerPanel detail={detail} /> : null}
          {activeTab === "activity" ? <ActivityPanel detail={detail} full /> : null}
        </div>
      </section>

      {suspendOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-on-background/40"
          role="presentation"
          onClick={() => {
            if (!actionLoading) {
              setSuspendOpen(false);
              setSuspendReason("");
            }
          }}
        >
          <div
            role="dialog"
            aria-modal
            aria-labelledby="suspend-customer-title"
            className="w-full max-w-md bg-surface border border-border rounded-lg p-gutter-xl space-y-gutter-lg shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="suspend-customer-title" className="font-headline text-headline-md text-on-surface">
              Suspend customer
            </h2>
            <p className="font-body text-body-sm text-muted-text">
              Suspend <span className="text-on-surface font-medium">{customer.name}</span>? They will
              not be able to book or complete their profile until reactivated.
            </p>
            <label className="block space-y-gutter-xs">
              <span className="font-label text-label-sm text-muted-text">Reason (optional)</span>
              <textarea
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                rows={3}
                className="w-full rounded-md border border-border bg-surface px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface"
                placeholder="Policy violation, fraud review, etc."
              />
            </label>
            <div className="flex justify-end gap-gutter-sm">
              <Button
                type="button"
                variant="secondary"
                disabled={actionLoading}
                onClick={() => {
                  setSuspendOpen(false);
                  setSuspendReason("");
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="text-danger-accent border-danger-accent/40"
                disabled={actionLoading}
                onClick={() => void handleSuspend()}
              >
                {actionLoading ? "Suspending…" : "Confirm suspension"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function OverviewPanel({
  detail,
  onTab,
}: {
  detail: CustomerDetail;
  onTab: (tab: CustomerDetailTab) => void;
}) {
  return (
    <div className="space-y-gutter-xl">
      <div className="grid lg:grid-cols-3 gap-gutter-xl">
        <section className="lg:col-span-2 space-y-gutter-lg">
          <Panel title="Personal Information">
            <dl className="grid sm:grid-cols-2 gap-gutter-md font-body text-body-sm">
              <Meta label="Full Name" value={detail.customer.name} />
              <Meta label="Phone Number" value={detail.phone} />
              <Meta label="Email Address" value={detail.email} />
              <Meta label="City" value={detail.customer.city} />
              <Meta label="State" value={detail.state} />
              <Meta label="Country" value={detail.country} />
              <Meta label="Account Registration Date" value={detail.joinedAt} className="sm:col-span-2" />
            </dl>
          </Panel>

          <Panel
            title="Recent Bookings"
            action={
              <button
                type="button"
                onClick={() => onTab("bookings")}
                className="font-label text-label-md text-primary hover:underline"
              >
                View All Bookings
              </button>
            }
          >
            <BookingsTable rows={detail.recentBookings} compact />
          </Panel>
        </section>

        <aside className="space-y-gutter-lg">
          <Panel title="Spending Overview">
            <p className="font-label text-label-md text-muted-text">Total Amount Spent</p>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {formatCustomerSpend(detail.customer.spent)}
            </p>
            <dl className="mt-gutter-lg space-y-gutter-md font-body text-body-sm">
              <Meta
                label="Total Successful Payments"
                value={String(detail.successfulPayments)}
              />
              <Meta label="Average Booking Value" value={detail.averageBookingValue} />
            </dl>
            <div className="mt-gutter-lg h-2 rounded-full overflow-hidden flex bg-surface-subtle border border-border">
              <span className="bg-primary h-full" style={{ width: `${detail.spendVenuesPct}%` }} />
              <span
                className="bg-secondary h-full"
                style={{ width: `${detail.spendEventsPct}%` }}
              />
            </div>
            <p className="mt-2 font-label text-label-sm text-muted-text flex justify-between">
              <span>Venues ({detail.spendVenuesPct}%)</span>
              <span>Events & Adventures ({detail.spendEventsPct}%)</span>
            </p>
          </Panel>

          <Panel
            title="Recent Account Activity"
            action={
              <button
                type="button"
                onClick={() => onTab("activity")}
                className="font-label text-label-md text-primary hover:underline"
              >
                Full timeline
              </button>
            }
          >
            <ActivityList events={detail.activity.slice(0, 4)} />
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function BookingsPanel({ detail }: { detail: CustomerDetail }) {
  return (
    <div className="space-y-gutter-md">
      <div className="flex flex-wrap gap-gutter-xs border-b border-border pb-gutter-sm">
        {["All Bookings", "Upcoming", "Completed", "Cancelled", "Checked In"].map((label, i) => (
          <button
            key={label}
            type="button"
            className={`px-gutter-md py-1.5 rounded-sm font-label text-label-md ${
              i === 0 ? "bg-primary text-on-primary" : "text-muted-text hover:bg-surface-subtle"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <BookingsTable rows={detail.allBookings} />
      <p className="font-body text-body-sm text-muted-text tabular-nums">
        Showing 1–{detail.allBookings.length} of {detail.bookingListTotal} bookings
      </p>
    </div>
  );
}

function PaymentsPanel({ detail }: { detail: CustomerDetail }) {
  if (detail.payments.length === 0) {
    return (
      <p className="font-body text-body-sm text-muted-text py-gutter-lg">
        No payment transactions recorded for this customer.
      </p>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[800px] text-left">
        <thead className="bg-surface-subtle/80 border-b border-border font-label text-label-sm text-muted-text uppercase">
          <tr>
            {["Transaction", "Booking", "Amount", "Method", "Gateway", "Date", "Status", "Actions"].map(
              (col) => (
                <th key={col} className="px-2 py-gutter-md whitespace-nowrap first:pl-gutter-lg last:pr-gutter-lg">
                  {col}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-border font-body text-body-sm">
          {detail.payments.map((p) => (
            <tr key={p.txnId} className="hover:bg-surface-subtle/70">
              <td className="pl-gutter-lg pr-2 py-2.5 font-label text-label-sm text-on-surface tabular-nums">
                {p.txnId}
              </td>
              <td className="px-2 py-2.5 text-primary tabular-nums">{p.bookingId}</td>
              <td className="px-2 py-2.5 tabular-nums">{formatCustomerSpend(p.amount)}</td>
              <td className="px-2 py-2.5">{p.method}</td>
              <td className="px-2 py-2.5 text-muted-text text-label-sm max-w-[200px] truncate">
                {p.gateway}
              </td>
              <td className="px-2 py-2.5 tabular-nums text-muted-text">{p.date}</td>
              <td className="px-2 py-2.5">
                <Badge variant="success" dot>
                  {p.status}
                </Badge>
              </td>
              <td className="pl-2 pr-gutter-lg py-2.5 text-right">
                <Link href="/payments" className="font-label text-label-sm text-primary hover:underline">
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function WishlistPanel({ detail }: { detail: CustomerDetail }) {
  if (detail.wishlist.length === 0) {
    return (
      <p className="font-body text-body-sm text-muted-text py-gutter-lg">No saved listings.</p>
    );
  }
  return (
    <div className="grid sm:grid-cols-2 gap-gutter-md">
      {detail.wishlist.map((item) => (
        <article
          key={item.title}
          className="flex gap-gutter-md p-gutter-md border border-border rounded-lg hover:border-border-strong"
        >
          <Image
            src={item.thumbnail}
            alt=""
            width={80}
            height={60}
            className="w-20 h-[3.75rem] rounded-md object-cover border border-border shrink-0"
          />
          <div>
            <p className="font-label text-label-md text-on-surface">{item.title}</p>
            <p className="font-body text-body-sm text-muted-text">
              {item.type} · {item.city}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

function CoPlayerPanel({ detail }: { detail: CustomerDetail }) {
  if (detail.coPlayerMatches.length === 0) {
    return (
      <p className="font-body text-body-sm text-muted-text py-gutter-lg">
        No co-player activity recorded.
      </p>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-surface-subtle/80 border-b border-border font-label text-label-sm text-muted-text uppercase">
          <tr>
            {["Match", "Sport", "Date", "Status"].map((col) => (
              <th key={col} className="px-gutter-lg py-gutter-md text-left">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border font-body text-body-sm">
          {detail.coPlayerMatches.map((m) => (
            <tr key={m.title}>
              <td className="px-gutter-lg py-gutter-md font-label text-label-md text-on-surface">
                {m.title}
              </td>
              <td className="px-gutter-lg py-gutter-md">{m.sport}</td>
              <td className="px-gutter-lg py-gutter-md tabular-nums text-muted-text">{m.date}</td>
              <td className="px-gutter-lg py-gutter-md">
                <Badge variant="success" dot>
                  {m.status}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ActivityPanel({ detail, full }: { detail: CustomerDetail; full?: boolean }) {
  return <ActivityList events={full ? detail.activity : detail.activity.slice(0, 4)} />;
}

function ActivityList({ events }: { events: CustomerDetail["activity"] }) {
  return (
    <ol className="space-y-gutter-md border-l-2 border-border ml-2 pl-gutter-lg">
      {events.map((event) => (
        <li key={`${event.title}-${event.time}`} className="relative">
          <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-primary border-2 border-surface" />
          <p className="font-label text-label-md text-on-surface">{event.title}</p>
          <p className="font-body text-body-sm text-muted-text tabular-nums mt-0.5">{event.time}</p>
        </li>
      ))}
    </ol>
  );
}

function BookingsTable({
  rows,
  compact,
}: {
  rows: CustomerDetail["recentBookings"];
  compact?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left">
        <thead className="border-b border-border font-label text-label-sm text-muted-text uppercase">
          <tr>
            {(compact
              ? ["Booking ID", "Listing", "Date", "Amount", "Status"]
              : [
                  "Booking ID",
                  "Listing Name",
                  "Type",
                  "Partner Name",
                  "Booking Date",
                  "Amount",
                  "Payment",
                  "Status",
                  "Actions",
                ]
            ).map((col, i) => (
              <th
                key={col}
                className={`py-gutter-md whitespace-nowrap ${i === 0 ? "pl-gutter-lg" : "px-2"} ${col === "Amount" ? "text-right" : ""}`}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border font-body text-body-sm">
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-surface-subtle/70">
              <td className="pl-gutter-lg pr-2 py-2.5 font-label text-label-sm text-primary tabular-nums">
                <Link href="/bookings" className="hover:underline">
                  {row.id}
                </Link>
              </td>
              <td className="px-2 py-2.5 text-on-surface">{row.listing}</td>
              {!compact ? (
                <>
                  <td className="px-2 py-2.5 text-muted-text">{row.listingType}</td>
                  <td className="px-2 py-2.5">{row.partner}</td>
                </>
              ) : null}
              <td className="px-2 py-2.5 text-muted-text tabular-nums whitespace-nowrap">
                {row.date}
              </td>
              <td
                className={`px-2 py-2.5 tabular-nums ${compact ? "text-right" : ""} ${!compact ? "text-right" : ""}`}
              >
                {formatCustomerSpend(row.amount)}
              </td>
              {!compact ? <td className="px-2 py-2.5">{row.paymentMethod}</td> : null}
              <td className={`px-2 py-2.5 ${compact ? "" : ""}`}>
                {bookingStatusBadge(row.status)}
              </td>
              {!compact ? (
                <td className="pl-2 pr-gutter-lg py-2.5 text-right">
                  <Link href="/bookings" className="font-label text-label-sm text-primary hover:underline">
                    View
                  </Link>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="bg-surface border border-border rounded-lg p-gutter-lg">
      <div className="flex items-center justify-between gap-gutter-md border-b border-border pb-gutter-md mb-gutter-md">
        <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function QuickStat({
  label,
  value,
  footnote,
  highlight,
}: {
  label: string;
  value: string;
  footnote: string;
  highlight?: boolean;
}) {
  return (
    <div className="px-gutter-lg py-gutter-lg">
      <span className="block font-label text-label-md text-muted-text">{label}</span>
      <span
        className={`font-headline text-headline-sm tabular-nums mt-0.5 block ${
          highlight ? "text-primary" : "text-on-surface"
        }`}
      >
        {value}
      </span>
      <span className="font-label text-label-sm text-muted-text mt-0.5 block">{footnote}</span>
    </div>
  );
}

function Meta({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-muted-text">{label}</dt>
      <dd className="text-on-surface mt-0.5">{value}</dd>
    </div>
  );
}
