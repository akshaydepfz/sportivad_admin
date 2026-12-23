"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  IndianRupee,
  Pencil,
  Percent,
  Ticket,
  UserRound,
  Users,
} from "lucide-react";
import type { CouponDetail, RedemptionStatus } from "@/lib/coupon-detail-data";
import { formatRupee } from "@/lib/coupon-detail-data";
import type { CouponStatus } from "@/lib/coupons-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function couponStatusBadge(status: CouponStatus) {
  switch (status) {
    case "Active":
      return (
        <Badge variant="success" dot>
          Active
        </Badge>
      );
    case "Scheduled":
      return (
        <Badge variant="primary" dot>
          Scheduled
        </Badge>
      );
    case "Expired":
      return <Badge variant="neutral">Expired</Badge>;
    default:
      return (
        <Badge variant="error" dot>
          Disabled
        </Badge>
      );
  }
}

function redemptionBadge(status: RedemptionStatus) {
  return status === "Applied" ? (
    <Badge variant="success" dot>
      Applied
    </Badge>
  ) : (
    <Badge variant="neutral" dot>
      Refunded
    </Badge>
  );
}

export function CouponDetailView({ detail }: { detail: CouponDetail }) {
  const { coupon, stats } = detail;
  const [statusFilter, setStatusFilter] = useState<"All" | RedemptionStatus>("All");
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (statusFilter === "All") return detail.redemptions;
    return detail.redemptions.filter((r) => r.status === statusFilter);
  }, [detail.redemptions, statusFilter]);

  const capacityLeftPct = Math.round(
    (stats.remainingUsage / coupon.totalUsageLimit) * 100,
  );

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  const kpiCards = [
    {
      label: "Total Redemptions",
      value: stats.totalRedemptions.toLocaleString("en-IN"),
      foot: `Out of ${coupon.totalUsageLimit.toLocaleString("en-IN")} limit`,
      icon: Ticket,
    },
    {
      label: "Remaining Usage",
      value: stats.remainingUsage.toLocaleString("en-IN"),
      foot: `${capacityLeftPct}% capacity left`,
      icon: Percent,
    },
    {
      label: "Total Discount Given",
      value: formatRupee(stats.totalDiscountGiven),
      foot: `Avg ${formatRupee(stats.avgDiscountPerRedemption)} / redemption`,
      icon: IndianRupee,
    },
    {
      label: "Unique Customers",
      value: stats.uniqueCustomers.toLocaleString("en-IN"),
      foot: "Distinct accounts",
      icon: Users,
    },
  ];

  const configFields: { label: string; value: string }[] = [
    { label: "Discount Type", value: coupon.discountType },
    { label: "Discount Value", value: coupon.discountValue },
    { label: "Minimum Booking", value: formatRupee(coupon.minBooking) },
    {
      label: "Maximum Discount",
      value: coupon.maxDiscount != null ? formatRupee(coupon.maxDiscount) : "—",
    },
    { label: "Per-Customer Limit", value: `${coupon.perCustomerLimit} uses` },
    {
      label: "Total Usage Limit",
      value: `${coupon.totalUsageLimit.toLocaleString("en-IN")} redemptions`,
    },
    {
      label: "Validity Period",
      value: `${coupon.validFrom} – ${coupon.validTo}`,
    },
    { label: "Applicable Categories", value: coupon.categories },
    { label: "Eligibility Rules", value: coupon.eligibility },
  ];

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl mx-auto space-y-gutter-xl pb-section">
      <Link
        href="/promotions"
        className="inline-flex items-center gap-gutter-sm font-label text-label-lg text-muted-text hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden />
        Back to Promotions
      </Link>

      <section className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-gutter-xl border-b border-border space-y-gutter-lg">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-gutter-lg">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface tabular-nums">
                  {coupon.code}
                </h1>
                <span className="font-headline text-headline-md text-muted-text">— {coupon.title}</span>
                {couponStatusBadge(coupon.status)}
              </div>
              <p className="font-body text-body-sm text-muted-text mt-gutter-sm">
                Created {coupon.createdDate} · {coupon.summaryLine}
              </p>
            </div>
            <div className="flex flex-wrap gap-gutter-sm shrink-0">
              <Button variant="secondary" className="text-label-md">
                <Pencil className="w-4 h-4" aria-hidden />
                Edit Coupon
              </Button>
              <Button
                variant="secondary"
                className="text-danger-accent border-danger-accent/40 text-label-md"
                onClick={() => showToast(`Disabled coupon ${coupon.code}`)}
              >
                Disable Coupon
              </Button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {kpiCards.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <article
                  key={kpi.label}
                  className="rounded-lg border border-border bg-surface p-gutter-lg flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-muted-text">{kpi.label}</span>
                    <span className="w-7 h-7 rounded-sm bg-surface-subtle text-muted-text flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5" aria-hidden />
                    </span>
                  </div>
                  <p className="font-display text-display-md-mobile text-on-surface tabular-nums">
                    {kpi.value}
                  </p>
                  <p className="font-label text-label-sm text-muted-text">{kpi.foot}</p>
                </article>
              );
            })}
          </div>
        </div>

        <div className="p-gutter-xl space-y-gutter-xl">
          <section aria-labelledby="coupon-config-heading">
            <h2
              id="coupon-config-heading"
              className="font-headline text-headline-md text-on-surface mb-gutter-lg"
            >
              Coupon Configuration & Rules
            </h2>
            <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-gutter-xl gap-y-gutter-md font-body text-body-sm">
              {configFields.map((field) => (
                <div key={field.label}>
                  <dt className="font-label text-label-sm text-muted-text">{field.label}</dt>
                  <dd className="text-on-surface mt-0.5">{field.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="redemption-history-heading" className="border-t border-border pt-gutter-xl">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-gutter-md mb-gutter-lg">
              <div>
                <h2
                  id="redemption-history-heading"
                  className="font-headline text-headline-md text-on-surface"
                >
                  Redemption History
                </h2>
                <p className="font-body text-body-sm text-muted-text mt-0.5">
                  Bookings where {coupon.code} was applied.
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <span className="font-label text-label-sm text-muted-text">Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as "All" | RedemptionStatus)}
                  aria-label="Filter redemption status"
                  className="rounded-sm border border-border bg-surface px-2.5 py-1.5 text-body-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="All">All</option>
                  <option value="Applied">Applied</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full min-w-[960px] text-left">
                <thead className="bg-surface-subtle/80 border-b border-border">
                  <tr className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                    {[
                      "Customer",
                      "Customer ID",
                      "Booking ID",
                      "Discount Applied",
                      "Booking Amount",
                      "Redemption Date",
                      "Status",
                    ].map((col) => (
                      <th key={col} className="px-2 py-gutter-md whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((row) => (
                    <tr key={row.bookingId} className="hover:bg-surface-subtle/60">
                      <td className="px-2 py-2.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2 font-label text-label-md text-on-surface">
                          <span className="w-7 h-7 rounded-full bg-primary-tint text-primary text-label-sm flex items-center justify-center">
                            <UserRound className="w-3.5 h-3.5" aria-hidden />
                          </span>
                          {row.customerName}
                        </span>
                      </td>
                      <td className="px-2 py-2.5 font-label text-label-sm text-primary tabular-nums">
                        <Link href={`/customers/${row.customerId}`} className="hover:underline">
                          {row.customerId}
                        </Link>
                      </td>
                      <td className="px-2 py-2.5 font-label text-label-sm text-primary tabular-nums">
                        {row.bookingId}
                      </td>
                      <td className="px-2 py-2.5 text-right font-label text-label-md tabular-nums">
                        {formatRupee(row.discountApplied)}
                      </td>
                      <td className="px-2 py-2.5 text-right font-body text-body-sm tabular-nums">
                        {formatRupee(row.bookingAmount)}
                      </td>
                      <td className="px-2 py-2.5 font-body text-body-sm text-muted-text tabular-nums whitespace-nowrap">
                        {row.redemptionDate}
                      </td>
                      <td className="px-2 py-2.5">{redemptionBadge(row.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="font-body text-body-sm text-muted-text mt-gutter-md">
              Showing 1–{filtered.length} of{" "}
              {detail.redemptionTotal.toLocaleString("en-IN")} redemptions
            </p>

            <nav
              aria-label="Redemption pagination"
              className="flex items-center justify-end gap-gutter-sm mt-gutter-md font-label text-label-md"
            >
              <button
                type="button"
                className="px-3 py-1.5 rounded-sm border border-border text-muted-text"
                disabled
              >
                Previous
              </button>
              <span className="px-2 py-1 rounded-sm bg-primary-tint text-primary tabular-nums">1</span>
              <button type="button" className="px-2 py-1 text-muted-text hover:text-on-surface tabular-nums">
                2
              </button>
              <button
                type="button"
                className="px-3 py-1.5 rounded-sm border border-border text-on-surface hover:bg-surface-subtle"
              >
                Next
              </button>
            </nav>
          </section>
        </div>
      </section>

      {toast ? (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}