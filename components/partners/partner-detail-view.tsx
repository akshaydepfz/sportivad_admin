"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  ShieldBan,
} from "lucide-react";
import { DetailTabBar, type DetailTabItem } from "@/components/admin/detail-tab-bar";
import type { PartnerDetail, PartnerDetailTab } from "@/lib/partner-detail-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const tabDefs: DetailTabItem<PartnerDetailTab>[] = [
  { id: "overview", label: "Overview" },
  { id: "business", label: "Business Profile" },
  { id: "kyc", label: "KYC & Documents" },
  { id: "listings", label: "Listings" },
  { id: "bookings", label: "Bookings" },
  { id: "payments", label: "Payments & Settlements" },
  { id: "activity", label: "Activity & Notes" },
];

export function PartnerDetailView({ detail }: { detail: PartnerDetail }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<PartnerDetailTab>("overview");
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const { partner } = detail;

  const isSuspended = partner.status === "Suspended";
  const canSuspend = partner.status === "Approved";

  async function handleSuspend() {
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/partners/${encodeURIComponent(partner.id)}/suspend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: suspendReason.trim() || undefined }),
      });
      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        throw new Error(payload?.error ?? "Failed to suspend partner");
      }
      setSuspendOpen(false);
      setSuspendReason("");
      router.refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Failed to suspend partner");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleReactivate() {
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(
        `/api/admin/partners/${encodeURIComponent(partner.id)}/reactivate`,
        { method: "POST" }
      );
      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        throw new Error(payload?.error ?? "Failed to reactivate partner");
      }
      router.refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Failed to reactivate partner");
    } finally {
      setActionLoading(false);
    }
  }

  const tabs = tabDefs.map((tab) => {
    if (tab.id === "kyc") {
      return {
        ...tab,
        badge: `${detail.kycVerifiedCount}/${detail.kycTotalCount || 4}`,
      };
    }
    if (tab.id === "listings") {
      return { ...tab, badge: String(detail.totalListings) };
    }
    if (tab.id === "bookings") {
      return { ...tab, badge: String(detail.totalBookings) };
    }
    return tab;
  });

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl mx-auto space-y-gutter-xl pb-section">
      <Link
        href="/partners"
        className="inline-flex items-center gap-gutter-sm font-label text-label-lg text-muted-text hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden />
        Back to Partners
      </Link>

      <section className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-gutter-xl border-b border-border flex flex-col lg:flex-row lg:items-start lg:justify-between gap-gutter-lg">
          <div className="flex items-start gap-gutter-lg min-w-0">
            <span className="w-14 h-14 rounded-lg bg-primary-tint text-primary font-headline text-headline-md flex items-center justify-center shrink-0">
              {partner.initials}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
                  {partner.name}
                </h1>
                <Badge
                  variant={
                    partner.status === "Approved"
                      ? "success"
                      : partner.status === "Suspended"
                        ? "neutral"
                        : partner.status === "Rejected"
                          ? "error"
                          : "warning"
                  }
                  dot={partner.status !== "Suspended"}
                >
                  {partner.status}
                </Badge>
                {detail.accountStatus === "Active" ? (
                  <Badge variant="lime">Active</Badge>
                ) : null}
                {detail.accountStatus === "Suspended" ? (
                  <Badge variant="error">Account suspended</Badge>
                ) : null}
              </div>
              <p className="font-label text-label-lg text-primary tabular-nums mt-0.5">{partner.id}</p>
              <p className="font-body text-body-sm text-muted-text mt-gutter-xs">
                {partner.category} · {partner.city}, {partner.state} · {detail.appliedLabel}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-gutter-sm shrink-0">
            <Button variant="secondary" className="text-label-md py-gutter-sm">
              <Pencil className="w-4 h-4" aria-hidden />
              Edit Partner
            </Button>
            {canSuspend ? (
              <Button
                type="button"
                variant="secondary"
                className="text-label-md py-gutter-sm text-danger-accent"
                disabled={actionLoading}
                onClick={() => {
                  setActionError(null);
                  setSuspendOpen(true);
                }}
              >
                <ShieldBan className="w-4 h-4" aria-hidden />
                Suspend Partner
              </Button>
            ) : null}
            {isSuspended ? (
              <Button
                type="button"
                variant="primary"
                className="text-label-md py-gutter-sm"
                disabled={actionLoading}
                onClick={() => void handleReactivate()}
              >
                Reactivate Partner
              </Button>
            ) : null}
            <Button variant="icon" aria-label="More actions">
              <MoreHorizontal className="w-4 h-4" aria-hidden />
            </Button>
          </div>
        </div>

        <div className="px-gutter-xl py-gutter-md bg-background border-b border-border flex flex-wrap gap-gutter-sm">
          <Button variant="secondary" className="py-1.5 text-label-md">
            <Copy className="w-3.5 h-3.5" aria-hidden />
            Copy Partner ID
          </Button>
          <Button variant="secondary" className="py-1.5 text-label-md">
            <Download className="w-3.5 h-3.5" aria-hidden />
            Download Statement
          </Button>
          <Button variant="secondary" className="py-1.5 text-label-md">
            <ExternalLink className="w-3.5 h-3.5" aria-hidden />
            Preview Public Storefront
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-border border-b border-border">
          <QuickStat label="Partner since" value={detail.partnerSince} />
          <QuickStat label="Total Listings" value={String(detail.totalListings)} />
          <QuickStat label="Total Bookings" value={String(detail.totalBookings)} />
          <QuickStat
            label="Total Revenue"
            value={detail.totalRevenue}
            highlight
          />
        </div>

        <DetailTabBar
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          ariaLabel="Partner sections"
        />

        <div className="p-gutter-xl">
          {activeTab === "overview" && <OverviewPanel detail={detail} onTab={setActiveTab} />}
          {activeTab === "business" && <BusinessPanel detail={detail} />}
          {activeTab === "kyc" && <KycPanel detail={detail} />}
          {activeTab === "listings" && <ListingsPanel detail={detail} full />}
          {activeTab === "bookings" && <BookingsPanel detail={detail} full />}
          {activeTab === "payments" && <PaymentsPanel detail={detail} />}
          {activeTab === "activity" && <ActivityPanel detail={detail} />}
        </div>
      </section>

      {actionError ? (
        <p className="font-body text-body-sm text-danger-accent" role="alert">
          {actionError}
        </p>
      ) : null}

      {suspendOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-on-background/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="suspend-partner-title"
        >
          <SuspendPartnerDialog
            partnerName={partner.name}
            reason={suspendReason}
            loading={actionLoading}
            onReasonChange={setSuspendReason}
            onCancel={() => {
              if (actionLoading) return;
              setSuspendOpen(false);
              setSuspendReason("");
            }}
            onConfirm={() => void handleSuspend()}
          />
        </div>
      ) : null}
    </div>
  );
}

function SuspendPartnerDialog({
  partnerName,
  reason,
  loading,
  onReasonChange,
  onCancel,
  onConfirm,
}: {
  partnerName: string;
  reason: string;
  loading: boolean;
  onReasonChange: (v: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <article className="w-full max-w-md bg-surface border border-border rounded-lg shadow-lg p-gutter-xl space-y-gutter-md">
      <h2 id="suspend-partner-title" className="font-headline text-headline-md text-on-surface">
        Suspend partner
      </h2>
      <p className="font-body text-body-sm text-muted-text">
        Suspend <span className="text-on-surface font-medium">{partnerName}</span>? They will lose
        access to the partner app and cannot manage listings or bookings until reactivated.
      </p>
      <label className="block">
        <span className="font-label text-label-md text-muted-text">Reason (optional)</span>
        <textarea
          value={reason}
          onChange={(e) => onReasonChange(e.target.value)}
          rows={3}
          className="mt-gutter-xs w-full rounded-sm border border-border bg-background px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          placeholder="e.g. Policy violation, pending investigation..."
        />
      </label>
      <div className="flex flex-wrap justify-end gap-gutter-sm pt-gutter-sm">
        <Button type="button" variant="secondary" disabled={loading} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="text-danger-accent border-danger-accent/40"
          disabled={loading}
          onClick={onConfirm}
        >
          {loading ? "Suspending…" : "Confirm suspension"}
        </Button>
      </div>
    </article>
  );
}

function QuickStat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="px-gutter-xl py-gutter-lg">
      <span className="block font-label text-label-md text-muted-text">{label}</span>
      <span
        className={`font-title text-title-sm tabular-nums mt-0.5 block ${
          highlight ? "text-primary font-semibold" : "text-on-surface"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function OverviewPanel({
  detail,
  onTab,
}: {
  detail: PartnerDetail;
  onTab: (t: PartnerDetailTab) => void;
}) {
  const { partner } = detail;
  return (
    <div className="space-y-gutter-xl">
      <OverviewStatsGrid detail={detail} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <article className="lg:col-span-7 bg-background border border-border rounded-lg p-gutter-xl">
          <header className="flex items-center justify-between gap-gutter-md mb-gutter-lg">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Business Information</h2>
              <p className="font-body text-body-sm text-muted-text">
                Registered entity and primary contact details.
              </p>
            </div>
            <Button variant="secondary" className="py-1 text-label-md">
              Edit Details
            </Button>
          </header>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <Info label="Legal Business Name" value={partner.legalName} />
            <Info label="Brand Name" value={partner.name} />
            <Info label="Business Category" value={partner.category} />
            <Info label="GSTIN" value={partner.gstin ?? "—"} mono />
            <Info label="Business Email" value={partner.email} primary />
            <Info label="Phone" value={partner.phone} mono />
            {detail.website ? (
              <Info label="Website" value={detail.website} primary />
            ) : null}
            <Info label="Registered Address" value={partner.address ?? `${partner.city}, ${partner.state}`} />
            <div className="sm:col-span-2 grid grid-cols-3 gap-gutter-md pt-gutter-sm border-t border-border">
              <Info label="City" value={partner.city} small />
              <Info label="State" value={partner.state} small />
              <Info label="Postal Code" value={detail.postalCode ?? "—"} small mono />
            </div>
          </dl>
        </article>

        <article className="lg:col-span-5 bg-surface border border-border rounded-lg flex flex-col">
          <div className="px-gutter-xl py-gutter-lg border-b border-border flex items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Verification Status</h2>
              <p className="font-body text-body-sm text-muted-text">
                {detail.verificationSteps.length >= 5
                  ? "All onboarding compliance checks passed."
                  : "Compliance checks in progress."}
              </p>
            </div>
            <span className="px-gutter-sm py-0.5 rounded-full bg-success-bg text-on-success-bg font-label text-label-md whitespace-nowrap">
              {detail.verificationSteps.filter((s) => s.status !== "Pending").length} /{" "}
              {Math.max(detail.verificationSteps.length, 5)} Verified
            </span>
          </div>
          <ul className="divide-y divide-border px-gutter-xl flex-1">
            {detail.verificationSteps.map((step) => (
              <li
                key={step.title}
                className="py-gutter-md flex items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span className="w-7 h-7 rounded-full bg-success-bg flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 text-primary" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="font-label text-label-lg text-on-surface">{step.title}</p>
                    <p className="font-body text-body-sm text-muted-text tabular-nums">
                      {step.timestamp}
                    </p>
                  </div>
                </div>
                <span className="font-label text-label-md text-primary">{step.status}</span>
              </li>
            ))}
          </ul>
          <div className="p-gutter-lg border-t border-border">
            <button
              type="button"
              onClick={() => onTab("kyc")}
              className="font-label text-label-md text-primary hover:underline"
            >
              View All Documents
            </button>
          </div>
        </article>
      </div>

      <ListingsPanel detail={detail} onViewAll={() => onTab("listings")} />
      <BookingsPanel detail={detail} onViewAll={() => onTab("bookings")} />
    </div>
  );
}

function OverviewStatsGrid({ detail }: { detail: PartnerDetail }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
      <article className="bg-surface border border-border rounded-lg p-gutter-xl">
        <span className="font-label text-label-md text-muted-text">Total Listings</span>
        <p className="font-display text-display-md-mobile text-on-surface tabular-nums mt-gutter-xs">
          {detail.totalListings}
        </p>
        <p className="font-body text-body-sm text-muted-text">{detail.listingsSubtitle}</p>
        <p className="font-body text-body-sm text-primary mt-gutter-xs">{detail.liveRate}</p>
      </article>
      <article className="bg-surface border border-border rounded-lg p-gutter-xl">
        <span className="font-label text-label-md text-muted-text">Published Listings</span>
        <p className="font-display text-display-md-mobile text-on-surface tabular-nums mt-gutter-xs">
          {detail.publishedListings}
        </p>
        <p className="font-body text-body-sm text-muted-text">Currently live on Sportivad</p>
      </article>
      <article className="bg-surface border border-border rounded-lg p-gutter-xl">
        <span className="font-label text-label-md text-muted-text">Total Bookings</span>
        <p className="font-display text-display-md-mobile text-on-surface tabular-nums mt-gutter-xs">
          {detail.totalBookings}
        </p>
        <p className="font-body text-body-sm text-muted-text">{detail.bookingsDelta}</p>
        <p className="font-body text-body-sm text-muted-text tabular-nums">{detail.avgBooking}</p>
      </article>
    </div>
  );
}

function BusinessPanel({ detail }: { detail: PartnerDetail }) {
  return (
    <article className="bg-background border border-border rounded-lg p-gutter-xl max-w-3xl">
      <h2 className="font-headline text-headline-md text-on-surface mb-gutter-lg">Business Profile</h2>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
        <Info label="Legal Business Name" value={detail.partner.legalName} />
        <Info label="Brand Name" value={detail.partner.name} />
        <Info label="Primary Contact" value={detail.partner.contactName} />
        <Info label="Business Category" value={detail.partner.category} />
        <Info label="GSTIN" value={detail.partner.gstin ?? "—"} mono />
        <Info label="Business Email" value={detail.partner.email} primary />
        <Info label="Phone" value={detail.partner.phone} mono />
        <Info label="Website" value={detail.website ?? "—"} primary />
        <Info
          label="Registered Address"
          value={detail.partner.address ?? `${detail.partner.city}, ${detail.partner.state}`}
          className="sm:col-span-2"
        />
      </dl>
    </article>
  );
}

function KycPanel({ detail }: { detail: PartnerDetail }) {
  const docs = detail.partner.kyc?.length
    ? detail.partner.kyc
    : detail.verificationSteps.map((s, i) => ({
        id: String(i),
        type: "PDF" as const,
        title: s.title,
        subtitle: s.timestamp,
        status: (s.status === "Pending" ? "Pending" : "Verified") as "Pending" | "Verified",
      }));

  return (
    <div className="space-y-gutter-md max-w-3xl">
      <h2 className="font-headline text-headline-md text-on-surface">KYC & Documents</h2>
      {docs.map((doc) => (
        <KycDocRow key={doc.id} doc={doc} />
      ))}
    </div>
  );
}

function KycDocRow({
  doc,
}: {
  doc: {
    id: string;
    type: string;
    title: string;
    subtitle: string;
    status: string;
  };
}) {
  return (
    <div className="p-gutter-md rounded-md border border-border bg-surface flex flex-col sm:flex-row sm:items-center gap-gutter-md">
      <div className="flex items-start gap-gutter-md flex-1">
        <span className="w-10 h-10 rounded-sm bg-surface-subtle border border-border flex items-center justify-center text-label-sm text-muted-text">
          {doc.type}
        </span>
        <div>
          <p className="font-label text-label-lg text-on-surface">{doc.title}</p>
          <p className="font-label text-label-md text-muted-text">{doc.subtitle}</p>
        </div>
      </div>
      <Badge variant={doc.status === "Verified" ? "success" : "warning"}>{doc.status}</Badge>
    </div>
  );
}

function ListingsPanel({
  detail,
  full,
  onViewAll,
}: {
  detail: PartnerDetail;
  full?: boolean;
  onViewAll?: () => void;
}) {
  const rows = full ? detail.listings : detail.listings.slice(0, 4);
  if (rows.length === 0) {
    return (
      <p className="font-body text-body-md text-muted-text">No listings for this partner yet.</p>
    );
  }

  return (
    <article className="bg-surface border border-border rounded-lg overflow-hidden">
      <header className="px-gutter-xl py-gutter-lg border-b border-border flex items-center justify-between">
        <h2 className="font-title text-title-sm text-on-surface">
          {full ? "All Listings" : "Recent Listings"}
        </h2>
        {!full && onViewAll ? (
          <button
            type="button"
            onClick={onViewAll}
            className="font-label text-label-md text-primary hover:underline"
          >
            View All Listings
          </button>
        ) : null}
      </header>
      <DataTable
        columns={["Listing Name", "Type", "Location", "Status", "Actions"]}
        rows={rows.map((r) => [
          r.name,
          r.type,
          r.location,
          <ListingStatus key={r.name} status={r.status} />,
          <button
            key={`${r.name}-action`}
            type="button"
            className="font-label text-label-md text-primary hover:underline"
          >
            View
          </button>,
        ])}
      />
    </article>
  );
}

function BookingsPanel({
  detail,
  full,
  onViewAll,
}: {
  detail: PartnerDetail;
  full?: boolean;
  onViewAll?: () => void;
}) {
  const rows = full ? detail.bookings : detail.bookings.slice(0, 4);
  if (rows.length === 0) {
    return (
      <p className="font-body text-body-md text-muted-text">No bookings for this partner yet.</p>
    );
  }

  return (
    <article className="bg-surface border border-border rounded-lg overflow-hidden">
      <header className="px-gutter-xl py-gutter-lg border-b border-border flex items-center justify-between">
        <h2 className="font-title text-title-sm text-on-surface">
          {full ? "All Bookings" : "Recent Bookings"}
        </h2>
        {!full && onViewAll ? (
          <button
            type="button"
            onClick={onViewAll}
            className="font-label text-label-md text-primary hover:underline"
          >
            View All Bookings
          </button>
        ) : null}
      </header>
      <DataTable
        columns={["Booking ID", "Customer", "Slot", "Amount", "Status"]}
        rows={rows.map((b) => [
          b.id,
          b.customer,
          b.slot,
          b.amount,
          <BookingStatus key={b.id} status={b.status} />,
        ])}
      />
    </article>
  );
}

function PaymentsPanel({ detail }: { detail: PartnerDetail }) {
  const p = detail.payments;
  const items = [
    { label: "Gross booking revenue", value: p.gross },
    { label: "Platform service fee (10%)", value: p.platformFee },
    { label: "Partner earnings", value: p.partnerEarnings, highlight: true },
    { label: "Pending payout", value: p.pendingPayout },
    { label: "Last settlement", value: p.lastPayout },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg max-w-4xl">
      {items.map((item) => (
        <article key={item.label} className="bg-surface border border-border rounded-lg p-gutter-xl">
          <p className="font-label text-label-md text-muted-text">{item.label}</p>
          <p
            className={`font-display text-headline-lg tabular-nums mt-gutter-xs ${
              item.highlight ? "text-primary" : "text-on-surface"
            }`}
          >
            {item.value}
          </p>
        </article>
      ))}
    </div>
  );
}

function ActivityPanel({ detail }: { detail: PartnerDetail }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      <article className="bg-surface border border-border rounded-lg p-gutter-xl">
        <h2 className="font-title text-title-sm text-on-surface mb-gutter-lg">Activity</h2>
        <ul className="divide-y divide-border">
          {detail.activity.map((item) => (
            <li key={item.title} className="py-gutter-md">
              <p className="font-label text-label-lg text-on-surface">{item.title}</p>
              <p className="font-body text-body-sm text-muted-text">{item.description}</p>
              <p className="font-label text-label-md text-muted-text mt-0.5">{item.time}</p>
            </li>
          ))}
        </ul>
      </article>
      <article className="bg-surface border border-border rounded-lg p-gutter-xl">
        <h2 className="font-title text-title-sm text-on-surface mb-gutter-lg">Internal Notes</h2>
        <p className="font-body text-body-sm text-on-surface">
          {detail.notes || "No internal notes added for this partner."}
        </p>
      </article>
    </div>
  );
}

function Info({
  label,
  value,
  mono,
  primary,
  small,
  className = "",
}: {
  label: string;
  value: string;
  mono?: boolean;
  primary?: boolean;
  small?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="font-label text-label-md text-muted-text">{label}</dt>
      <dd
        className={`mt-0.5 ${small ? "font-body text-body-sm" : "font-body text-body-md"} ${
          primary ? "text-primary" : "text-on-surface"
        } ${mono ? "tabular-nums font-medium" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}

function DataTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[640px]">
        <thead>
          <tr className="border-b border-border bg-surface-subtle/60">
            {columns.map((col) => (
              <th
                key={col}
                className={`px-gutter-md py-gutter-sm font-label text-label-md text-muted-text font-medium ${
                  col === "Actions" ? "text-right" : ""
                }`}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border text-body-sm font-body">
          {rows.map((cells, i) => (
            <tr key={i} className="hover:bg-surface-subtle/40">
              {cells.map((cell, j) => (
                <td
                  key={j}
                  className={`px-gutter-md py-gutter-md text-on-surface ${
                    j === 0 ? "font-medium" : j === cells.length - 1 && columns.at(-1) === "Actions"
                      ? "text-right"
                      : ""
                  } ${j === 3 && typeof cell === "string" && cell.startsWith("₹") ? "tabular-nums font-medium" : ""}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ListingStatus({ status }: { status: PartnerDetail["listings"][0]["status"] }) {
  if (status === "Under Review") {
    return (
      <span className="px-2 py-0.5 rounded-full bg-amber-bg text-on-amber-bg font-label text-label-sm">
        Under Review
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded-full bg-success-bg text-on-success-bg font-label text-label-sm">
      {status}
    </span>
  );
}

function BookingStatus({ status }: { status: PartnerDetail["bookings"][0]["status"] }) {
  const styles = {
    Confirmed: "bg-success-bg text-on-success-bg",
    Completed: "bg-primary-tint text-on-primary-tint",
    Cancelled: "bg-danger-bg text-on-danger-bg",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full font-label text-label-sm ${styles[status]}`}>
      {status}
    </span>
  );
}