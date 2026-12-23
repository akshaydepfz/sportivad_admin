"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ImageIcon,
  IndianRupee,
  Megaphone,
  Percent,
  Plus,
  Search,
  Ticket,
} from "lucide-react";
import { formatRupee } from "@/lib/coupons-data";
import {
  type BannerPlacement,
  type BannerTab,
  type CouponListRow,
  type CouponTab,
  type PromoSectionTab,
  type PromotionalBanner,
  bannerTabCounts,
  couponListRows,
  couponTabCounts,
  promotionStats,
  promotionalBanners,
} from "@/lib/promotions-data";
import { THUMB_TREK } from "@/lib/listings-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { BannerStatus } from "@/lib/promotions-data";
import type { CouponStatus } from "@/lib/coupons-data";

function bannerStatusBadge(status: BannerStatus) {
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
      return <Badge variant="neutral">Draft</Badge>;
  }
}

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

export function PromotionsManagement() {
  const router = useRouter();
  const [section, setSection] = useState<PromoSectionTab>("banners");
  const [bannerTab, setBannerTab] = useState<BannerTab>("All");
  const [couponTab, setCouponTab] = useState<CouponTab>("All");
  const [bannerSearch, setBannerSearch] = useState("");
  const [couponSearch, setCouponSearch] = useState("");
  const [placement, setPlacement] = useState<"All" | BannerPlacement>("All");
  const [discountType, setDiscountType] = useState<"All" | "Percentage" | "Fixed">("All");
  const [usageType, setUsageType] = useState<"All" | "Multi-use" | "First Booking">("All");
  const [toast, setToast] = useState<string | null>(null);

  const filteredBanners = useMemo(() => {
    return promotionalBanners.filter((b) => {
      if (bannerTab !== "All" && b.status !== bannerTab) return false;
      if (placement !== "All" && b.placement !== placement) return false;
      if (!bannerSearch.trim()) return true;
      const q = bannerSearch.toLowerCase();
      return b.title.toLowerCase().includes(q) || b.description.toLowerCase().includes(q);
    });
  }, [bannerTab, placement, bannerSearch]);

  const filteredCoupons = useMemo(() => {
    return couponListRows.filter((c) => {
      if (couponTab !== "All" && c.status !== couponTab) return false;
      if (discountType !== "All" && c.discountType !== discountType) return false;
      if (usageType === "Multi-use" && c.usageType !== "Multi-use") return false;
      if (usageType === "First Booking" && c.usageType !== "First Booking") return false;
      if (!couponSearch.trim()) return true;
      const q = couponSearch.toLowerCase();
      return (
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q)
      );
    });
  }, [couponTab, discountType, usageType, couponSearch]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl pb-section">
      <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-lg">
        <div>
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
            Promotions
          </h1>
          <p className="font-body text-body-md text-muted-text mt-gutter-xs">
            Manage app banners, campaigns and discount coupons across Sportivad.
          </p>
        </div>
        <div className="flex flex-wrap gap-gutter-sm">
          <Button variant="secondary" className="text-label-lg py-gutter-sm">
            <ImageIcon className="w-4 h-4" aria-hidden />
            Create Banner
          </Button>
          <Button className="text-label-lg py-gutter-sm" onClick={() => showToast("Create coupon flow")}>
            <Plus className="w-4 h-4" aria-hidden />
            Create Coupon
          </Button>
        </div>
      </section>

      <div
        role="tablist"
        aria-label="Promotions sections"
        className="flex flex-wrap gap-gutter-md border-b border-border"
      >
        {(
          [
            { id: "banners" as const, label: "Banners", count: promotionStats.banners.total },
            { id: "coupons" as const, label: "Coupons", count: promotionStats.coupons.tabTotal },
          ] as const
        ).map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(tab.id)}
              className={`pb-gutter-md border-b-2 font-label text-label-lg flex items-center gap-1.5 ${
                active
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-text hover:text-on-surface"
              }`}
            >
              {tab.label}
              <span
                className={`px-1.5 py-0.5 rounded-xs text-label-sm tabular-nums ${
                  active ? "bg-primary-tint text-primary" : "bg-surface-subtle text-muted-text"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {section === "banners" ? (
        <BannersPanel
          banners={filteredBanners}
          tab={bannerTab}
          onTabChange={setBannerTab}
          search={bannerSearch}
          onSearchChange={setBannerSearch}
          placement={placement}
          onPlacementChange={setPlacement}
          onAction={showToast}
        />
      ) : (
        <CouponsPanel
          coupons={filteredCoupons}
          tab={couponTab}
          onTabChange={setCouponTab}
          search={couponSearch}
          onSearchChange={setCouponSearch}
          discountType={discountType}
          onDiscountTypeChange={setDiscountType}
          usageType={usageType}
          onUsageTypeChange={setUsageType}
          onView={(code) => router.push(`/promotions/coupons/${code}`)}
          onAction={showToast}
        />
      )}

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

function BannersPanel({
  banners,
  tab,
  onTabChange,
  search,
  onSearchChange,
  placement,
  onPlacementChange,
  onAction,
}: {
  banners: PromotionalBanner[];
  tab: BannerTab;
  onTabChange: (t: BannerTab) => void;
  search: string;
  onSearchChange: (v: string) => void;
  placement: "All" | BannerPlacement;
  onPlacementChange: (v: "All" | BannerPlacement) => void;
  onAction: (msg: string) => void;
}) {
  const kpi = promotionStats.banners;
  const bannerTabs: { id: BannerTab; label: string }[] = [
    { id: "All", label: "All Banners" },
    { id: "Active", label: "Active" },
    { id: "Scheduled", label: "Scheduled" },
    { id: "Expired", label: "Expired" },
    { id: "Draft", label: "Draft" },
  ];

  return (
    <div className="space-y-gutter-xl">
      <section className="grid sm:grid-cols-3 gap-gutter-md">
        <KpiCard label="Active Banners" value={kpi.active.value} footnote={kpi.active.footnote} icon={Megaphone} />
        <KpiCard label="Scheduled Banners" value={kpi.scheduled.value} footnote={kpi.scheduled.footnote} icon={ImageIcon} />
        <KpiCard label="Expired Banners" value={kpi.expired.value} footnote={kpi.expired.footnote} icon={Megaphone} />
      </section>

      <article className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="px-gutter-lg pt-gutter-lg border-b border-border space-y-gutter-md">
          <div className="flex flex-wrap gap-gutter-md border-b border-border">
            {bannerTabs.map((t) => (
              <TabButton
                key={t.id}
                active={tab === t.id}
                label={t.label}
                count={bannerTabCounts[t.id]}
                onClick={() => onTabChange(t.id)}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-gutter-xs pb-gutter-md">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2" aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search banners..."
                className="w-full pl-9 pr-3 py-1.5 rounded-sm border border-border bg-surface text-body-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>
            <FilterSelect
              label="Placement"
              value={placement}
              onChange={(v) => onPlacementChange(v as "All" | BannerPlacement)}
              options={["All", "Home Screen", "Sports Category", "Events", "Adventures"]}
              format={(v) => (v === "All" ? "Placement: All" : v)}
            />
            <p className="font-label text-label-sm text-muted-text">Drag cards to adjust display order</p>
          </div>
        </div>

        {banners.length === 0 ? (
          <EmptyState
            title="No banners match your filters"
            body="Try adjusting your search or status filter, or create a new promotional banner."
          />
        ) : (
          <ul className="p-gutter-lg grid sm:grid-cols-2 xl:grid-cols-2 gap-gutter-lg">
            {banners.map((banner) => (
              <li key={banner.id}>
                <article className="bg-surface border border-border rounded-lg overflow-hidden flex flex-col h-full">
                  <div className="relative h-44 bg-surface-subtle overflow-hidden">
                    <Image src={THUMB_TREK} alt="" fill className="object-cover" sizes="(max-width:768px) 100vw, 50vw" />
                    <span className="absolute top-2 left-2 font-label text-label-sm bg-surface/90 border border-border px-2 py-0.5 rounded-xs">
                      {banner.placement} · #{banner.sortOrder}
                    </span>
                    <span className="absolute top-2 right-2">{bannerStatusBadge(banner.status)}</span>
                  </div>
                  <div className="p-gutter-lg flex flex-col flex-1 gap-gutter-md">
                    <div>
                      <h3 className="font-headline text-headline-md text-on-surface">{banner.title}</h3>
                      <p className="font-body text-body-sm text-muted-text mt-1">{banner.description}</p>
                    </div>
                    <dl className="grid grid-cols-3 gap-2 font-label text-label-sm text-muted-text">
                      <div>
                        <dt>Start Date</dt>
                        <dd className="text-on-surface tabular-nums mt-0.5">{banner.startDate}</dd>
                      </div>
                      <div>
                        <dt>End Date</dt>
                        <dd className="text-on-surface tabular-nums mt-0.5">{banner.endDate}</dd>
                      </div>
                      <div>
                        <dt>Updated</dt>
                        <dd className="text-on-surface tabular-nums mt-0.5">{banner.updatedAt}</dd>
                      </div>
                    </dl>
                    <div className="flex flex-wrap gap-2 mt-auto pt-gutter-sm border-t border-border">
                      <Button variant="secondary" className="text-label-sm py-1" onClick={() => onAction("Preview banner")}>
                        Preview
                      </Button>
                      <Button variant="secondary" className="text-label-sm py-1" onClick={() => onAction(`Edit ${banner.id}`)}>
                        Edit
                      </Button>
                      <button
                        type="button"
                        className="font-label text-label-sm text-muted-text hover:text-on-surface px-2"
                        onClick={() => onAction(`Duplicated ${banner.id}`)}
                      >
                        Duplicate
                      </button>
                      {banner.status === "Expired" ? (
                        <button
                          type="button"
                          className="font-label text-label-sm text-danger-accent hover:underline px-2 ml-auto"
                          onClick={() => onAction(`Deleted ${banner.id}`)}
                        >
                          Delete
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </article>
    </div>
  );
}

function CouponsPanel({
  coupons,
  tab,
  onTabChange,
  search,
  onSearchChange,
  discountType,
  onDiscountTypeChange,
  usageType,
  onUsageTypeChange,
  onView,
  onAction,
}: {
  coupons: CouponListRow[];
  tab: CouponTab;
  onTabChange: (t: CouponTab) => void;
  search: string;
  onSearchChange: (v: string) => void;
  discountType: "All" | "Percentage" | "Fixed";
  onDiscountTypeChange: (v: "All" | "Percentage" | "Fixed") => void;
  usageType: "All" | "Multi-use" | "First Booking";
  onUsageTypeChange: (v: "All" | "Multi-use" | "First Booking") => void;
  onView: (code: string) => void;
  onAction: (msg: string) => void;
}) {
  const kpi = promotionStats.coupons;
  const couponTabs: { id: CouponTab; label: string }[] = [
    { id: "All", label: "All Coupons" },
    { id: "Active", label: "Active" },
    { id: "Scheduled", label: "Scheduled" },
    { id: "Expired", label: "Expired" },
    { id: "Disabled", label: "Disabled" },
  ];

  return (
    <div className="space-y-gutter-xl">
      <section className="grid sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md">
        <KpiCard label="Total Coupons" value={kpi.total.value} footnote={kpi.total.footnote} icon={Ticket} />
        <KpiCard label="Active Coupons" value={kpi.active.value} footnote={kpi.active.footnote} icon={Ticket} highlight />
        <KpiCard label="Scheduled Coupons" value={kpi.scheduled.value} footnote={kpi.scheduled.footnote} icon={Percent} />
        <KpiCard label="Total Redemptions" value={kpi.redemptions.value} footnote={kpi.redemptions.footnote} icon={Megaphone} />
        <KpiCard label="Total Discount Given" value={kpi.discountGiven.value} footnote={kpi.discountGiven.footnote} icon={IndianRupee} />
      </section>

      <article className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="px-gutter-lg pt-gutter-lg border-b border-border space-y-gutter-md">
          <div className="flex flex-wrap gap-gutter-md border-b border-border">
            {couponTabs.map((t) => (
              <TabButton
                key={t.id}
                active={tab === t.id}
                label={t.label}
                count={couponTabCounts[t.id]}
                onClick={() => onTabChange(t.id)}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-gutter-xs pb-gutter-md">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2" aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search coupon code or name..."
                className="w-full pl-9 pr-3 py-1.5 rounded-sm border border-border bg-surface text-body-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>
            <FilterSelect
              label="Discount type"
              value={discountType}
              onChange={(v) => onDiscountTypeChange(v as "All" | "Percentage" | "Fixed")}
              options={["All", "Percentage", "Fixed"]}
              format={(v) =>
                v === "All" ? "Discount Type: All" : v === "Fixed" ? "Fixed Amount" : "Percentage"
              }
            />
            <FilterSelect
              label="Usage"
              value={usageType}
              onChange={(v) => onUsageTypeChange(v as "All" | "Multi-use" | "First Booking")}
              options={["All", "Multi-use", "First Booking"]}
              format={(v) => (v === "All" ? "Usage: All" : v)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {coupons.length === 0 ? (
            <EmptyState
              title="No coupons match your filters"
              body="Try adjusting your search or filter criteria, or create a new discount coupon."
            />
          ) : (
            <table className="w-full min-w-[1040px] text-left">
              <thead className="bg-surface-subtle/80 border-b border-border">
                <tr className="font-label text-label-sm text-muted-text uppercase">
                  {[
                    "Coupon Code",
                    "Coupon Name",
                    "Discount Type",
                    "Discount Value",
                    "Min Booking",
                    "Max Discount",
                    "Used / Limit",
                    "Validity",
                    "Status",
                    "Actions",
                  ].map((col) => (
                    <th key={col} className="px-2 py-gutter-md whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {coupons.map((row) => (
                  <tr
                    key={row.code}
                    className="hover:bg-surface-subtle/70 cursor-pointer"
                    onClick={() => onView(row.code)}
                  >
                    <td className="px-2 py-2.5 font-label text-label-md text-primary tabular-nums">{row.code}</td>
                    <td className="px-2 py-2.5 font-body text-body-sm">{row.name}</td>
                    <td className="px-2 py-2.5 font-body text-body-sm">{row.discountType}</td>
                    <td className="px-2 py-2.5 font-label text-label-md tabular-nums">{row.discountValue}</td>
                    <td className="px-2 py-2.5 text-right tabular-nums">{formatRupee(row.minBooking)}</td>
                    <td className="px-2 py-2.5 text-right tabular-nums">
                      {row.maxDiscount != null ? formatRupee(row.maxDiscount) : "—"}
                    </td>
                    <td className="px-2 py-2.5 text-right font-label text-label-md tabular-nums">
                      {row.used.toLocaleString("en-IN")} / {row.limit.toLocaleString("en-IN")}
                    </td>
                    <td className="px-2 py-2.5 font-body text-body-sm text-muted-text whitespace-nowrap">
                      {row.validityLabel}
                    </td>
                    <td className="px-2 py-2.5">{couponStatusBadge(row.status)}</td>
                    <td className="px-2 py-2.5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-2 justify-end">
                        <Link
                          href={`/promotions/coupons/${row.code}`}
                          className="font-label text-label-sm text-primary hover:underline"
                        >
                          View
                        </Link>
                        <button
                          type="button"
                          className="font-label text-label-sm text-muted-text hover:text-on-surface"
                          onClick={() => onAction(`Edit ${row.code}`)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="font-label text-label-sm text-muted-text hover:text-on-surface"
                          onClick={() => onAction(`Disable ${row.code}`)}
                        >
                          {row.status === "Expired" ? "Delete" : "Disable"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </article>
    </div>
  );
}

function TabButton({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`pb-gutter-md border-b-2 font-label text-label-lg flex items-center gap-1.5 whitespace-nowrap ${
        active ? "border-primary text-primary" : "border-transparent text-muted-text hover:text-on-surface"
      }`}
    >
      {label}
      <span
        className={`px-1.5 py-0.5 rounded-xs text-label-sm tabular-nums ${
          active ? "bg-primary-tint text-primary" : "bg-surface-subtle text-muted-text"
        }`}
      >
        {count.toLocaleString("en-IN")}
      </span>
    </button>
  );
}

function KpiCard({
  label,
  value,
  footnote,
  icon: Icon,
  highlight,
}: {
  label: string;
  value: string;
  footnote: string;
  icon: import("react").ComponentType<{ className?: string }>;
  highlight?: boolean;
}) {
  return (
    <article className="rounded-lg border border-border bg-surface p-gutter-lg">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-label text-label-sm text-muted-text">{label}</span>
        <span className="w-7 h-7 rounded-sm bg-surface-subtle flex items-center justify-center text-muted-text">
          <Icon className="w-3.5 h-3.5" aria-hidden />
        </span>
      </div>
      <p
        className={`font-display text-display-md-mobile tabular-nums ${
          highlight ? "text-primary" : "text-on-surface"
        }`}
      >
        {value}
      </p>
      <p className="font-label text-label-sm text-muted-text mt-0.5">{footnote}</p>
    </article>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  format,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  format: (v: string) => string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-sm border border-border bg-surface px-2.5 py-1.5 text-body-sm"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {format(opt)}
        </option>
      ))}
    </select>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="px-gutter-xl py-gutter-xl text-center">
      <p className="font-headline text-headline-md text-on-surface">{title}</p>
      <p className="font-body text-body-sm text-muted-text mt-gutter-sm max-w-md mx-auto">{body}</p>
    </div>
  );
}
