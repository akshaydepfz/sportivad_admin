"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Download,
  LogIn,
  Search,
  XCircle,
} from "lucide-react";
import type { AdminBookingsListResult } from "@/lib/bookings/admin-bookings";
import { downloadBookingsExcel } from "@/lib/export/bookings-excel";
import {
  type Booking,
  type BookingTab,
  formatBookingAmount,
} from "@/lib/bookings-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const statusTabs: { id: BookingTab; label: string }[] = [
  { id: "All", label: "All Bookings" },
  { id: "Upcoming", label: "Upcoming" },
  { id: "Checked In", label: "Checked In" },
  { id: "Completed", label: "Completed" },
  { id: "Cancelled", label: "Cancelled" },
];

function formatTabCount(n: number) {
  return n.toLocaleString("en-IN");
}

function bookingStatusBadge(status: Booking["bookingStatus"]) {
  switch (status) {
    case "Completed":
      return (
        <Badge variant="success" dot>
          Completed
        </Badge>
      );
    case "Checked In":
      return (
        <Badge variant="lime" dot>
          Checked In
        </Badge>
      );
    case "Cancelled":
      return (
        <Badge variant="error" dot>
          Cancelled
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

function paymentBadge(status: Booking["paymentStatus"]) {
  switch (status) {
    case "Paid":
      return (
        <Badge variant="success" dot>
          Paid
        </Badge>
      );
    case "Refunded":
      return (
        <Badge variant="neutral" dot>
          Refunded
        </Badge>
      );
    case "Refund Pending":
      return (
        <Badge variant="warning" dot>
          Refund Pending
        </Badge>
      );
    default:
      return (
        <Badge variant="error" dot>
          Failed
        </Badge>
      );
  }
}

export function BookingsManagement({ initial }: { initial: AdminBookingsListResult }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<BookingTab>("All");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [partner, setPartner] = useState("All");
  const [city, setCity] = useState("All");
  const [listingType, setListingType] = useState("All");
  const [paymentStatus, setPaymentStatus] = useState("All");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [listState, setListState] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const skipNextFetch = useRef(true);

  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(handle);
  }, [search]);

  useEffect(() => {
    if (skipNextFetch.current && activeTab === "All" && debouncedSearch === "") {
      skipNextFetch.current = false;
      return;
    }
    skipNextFetch.current = false;

    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const params = new URLSearchParams({ tab: activeTab });
        if (debouncedSearch) params.set("q", debouncedSearch);
        const res = await fetch(`/api/admin/bookings?${params.toString()}`);
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error ?? "Failed to load bookings");
        }
        const data = (await res.json()) as AdminBookingsListResult;
        if (!cancelled) {
          setListState(data);
          setSelected(new Set());
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : "Failed to load bookings");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [activeTab, debouncedSearch]);

  const filtered = useMemo(() => {
    return listState.bookings.filter((b) => {
      if (bookingStatusFilter !== "All" && b.bookingStatus !== bookingStatusFilter) return false;
      if (paymentStatus !== "All" && b.paymentStatus !== paymentStatus) return false;
      if (listingType !== "All" && b.listingType !== listingType) return false;
      if (partner !== "All" && b.partner !== partner) return false;
      if (city !== "All" && b.city !== city) return false;
      return true;
    });
  }, [listState.bookings, partner, city, listingType, paymentStatus, bookingStatusFilter]);

  const { stats, tabCounts, total, source } = listState;
  const allSelected = filtered.length > 0 && filtered.every((b) => selected.has(b.id));

  function toggleAll() {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(filtered.map((b) => b.id)));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function clearFilters() {
    setPartner("All");
    setCity("All");
    setListingType("All");
    setPaymentStatus("All");
    setBookingStatusFilter("All");
    setSearch("");
  }

  function handleExportBookings() {
    const rows =
      selected.size > 0 ? filtered.filter((b) => selected.has(b.id)) : filtered;
    downloadBookingsExcel(rows);
  }

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl">
      <section
        aria-label="Bookings header"
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-lg"
      >
        <div>
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
            Bookings
          </h1>
          <p className="font-body text-body-md text-muted-text mt-gutter-xs">
            Manage all customer bookings across the Sportivad platform.
            {source === "mock" ? (
              <span className="block text-label-sm text-amber-accent mt-gutter-xs">
                Using mock data — set SPORTIVAD_API_BASE_URL and sign in to load live bookings from
                the API.
              </span>
            ) : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-md">
          <select
            defaultValue="30d"
            aria-label="Date range"
            className="py-1.5 pl-3 pr-8 rounded-sm bg-surface border border-border font-label text-label-md text-on-surface focus:outline-none focus:border-primary"
          >
            <option value="30d">Last 30 Days</option>
            <option value="7d">Last 7 Days</option>
            <option value="today">Today (23 Dec)</option>
            <option value="90d">Last 90 Days</option>
          </select>
          <Button
            type="button"
            variant="secondary"
            className="py-gutter-sm text-label-lg"
            disabled={filtered.length === 0}
            onClick={handleExportBookings}
          >
            <Download className="w-4 h-4 text-primary" aria-hidden />
            Export Bookings
          </Button>
        </div>
      </section>

      <section
        aria-label="Booking statistics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-gutter-lg"
      >
        <StatCard
          label="Total Bookings"
          value={stats.total.value}
          footnote={stats.total.footnote}
          icon={CalendarCheck}
        />
        <StatCard
          label="Upcoming"
          value={stats.upcoming.value}
          footnote={stats.upcoming.footnote}
          icon={Clock}
          variant="primary"
        />
        <StatCard
          label="Completed"
          value={stats.completed.value}
          footnote={stats.completed.footnote}
          icon={CheckCircle2}
          iconTint="success"
        />
        <StatCard
          label="Checked In"
          value={stats.checkedIn.value}
          footnote={stats.checkedIn.footnote}
          icon={LogIn}
          variant="lime"
        />
        <StatCard
          label="Cancelled"
          value={stats.cancelled.value}
          footnote={stats.cancelled.footnote}
          icon={XCircle}
        />
      </section>

      <div className="border-b border-border overflow-x-auto">
        <div
          role="tablist"
          aria-label="Filter by booking status"
          className="flex items-center gap-gutter-lg min-w-max"
        >
          {statusTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`status-tab pb-gutter-md border-b-2 font-label text-label-lg whitespace-nowrap inline-flex items-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-text hover:text-on-surface"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-xs font-label text-label-sm tabular-nums ${
                    active
                      ? "bg-primary-tint text-on-primary-tint"
                      : "bg-surface-subtle text-muted-text"
                  }`}
                >
                  {formatTabCount(tabCounts[tab.id])}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <article className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-gutter-lg border-b border-border space-y-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search booking ID, customer, venue or partner..."
                aria-label="Search bookings"
                className="w-full pl-8 pr-3 py-1.5 rounded-sm bg-surface border border-border text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <FilterSelect
              label="Partner"
              value={partner}
              onChange={setPartner}
              options={[
                "All",
                "Smash Arena",
                "Elite Sports Club",
                "WildTrail Adventures",
                "ProPlay Sports",
                "City Sports Hub",
              ]}
            />
            <FilterSelect
              label="City"
              value={city}
              onChange={setCity}
              options={["All", "Kozhikode", "Kochi", "Bangalore", "Wayanad", "Kannur"]}
            />
            <FilterSelect
              label="Listing Type"
              value={listingType}
              onChange={setListingType}
              options={["All", "Venue", "Event", "Adventure"]}
            />
            <FilterSelect
              label="Payment"
              value={paymentStatus}
              onChange={setPaymentStatus}
              options={["All", "Paid", "Refunded", "Refund Pending", "Failed"]}
            />
            <FilterSelect
              label="Status"
              value={bookingStatusFilter}
              onChange={setBookingStatusFilter}
              options={["All", "Upcoming", "Checked In", "Completed", "Cancelled"]}
            />
            <Button variant="secondary" className="py-1.5 text-body-sm">
              More Filters
            </Button>
            <button
              type="button"
              onClick={clearFilters}
              className="font-label text-label-md text-primary hover:underline px-gutter-sm py-1.5"
            >
              Clear Filters
            </button>
          </div>

          {selected.size > 0 ? (
            <div className="flex flex-wrap items-center gap-gutter-md p-gutter-md rounded-md bg-primary-tint border border-border">
              <span className="font-label text-label-lg text-on-primary-tint tabular-nums">
                {selected.size} booking{selected.size === 1 ? "" : "s"} selected
              </span>
              <Button
                type="button"
                variant="secondary"
                className="py-1.5 text-label-md"
                onClick={handleExportBookings}
              >
                Export Selected
              </Button>
              <button
                type="button"
                onClick={() => setSelected(new Set())}
                className="font-label text-label-md text-primary hover:underline"
              >
                Clear
              </button>
            </div>
          ) : null}
        </div>

        {loadError ? (
          <p className="px-gutter-lg py-gutter-md font-body text-body-sm text-danger-accent">
            {loadError}
          </p>
        ) : null}

        <div
          className={`overflow-x-auto ${loading ? "opacity-60 pointer-events-none" : ""}`}
          aria-busy={loading}
        >
          <table className="w-full text-left border-collapse min-w-[1100px]">
            <thead>
              <tr className="border-b border-border bg-surface-subtle">
                <th scope="col" className="pl-gutter-lg pr-gutter-sm py-gutter-md w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all bookings"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="w-4 h-4 rounded-xs border-border-strong text-primary focus:ring-primary"
                  />
                </th>
                {[
                  "Booking ID",
                  "Customer",
                  "Venue / Listing",
                  "Partner",
                  "Date & Time",
                  "Amount",
                  "Payment",
                  "Status",
                  "Actions",
                ].map((col) => (
                  <th
                    key={col}
                    scope="col"
                    className={`px-gutter-sm py-gutter-md font-label text-label-md text-muted-text whitespace-nowrap ${
                      col === "Actions" ? "pr-gutter-lg text-right" : ""
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-muted-text"
                  >
                    No bookings match your filters.
                  </td>
                </tr>
              ) : null}
              {filtered.map((booking) => (
                  <tr
                    key={booking.id}
                    onClick={() => router.push(`/bookings/${booking.id}`)}
                    className="hover:bg-surface-subtle/40 transition-colors cursor-pointer"
                  >
                    <td
                      className="pl-gutter-lg pr-gutter-sm py-gutter-md"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        aria-label={`Select ${booking.customer}`}
                        checked={selected.has(booking.id)}
                        onChange={() => toggleOne(booking.id)}
                        className="w-4 h-4 rounded-xs border-border-strong text-primary focus:ring-primary"
                      />
                    </td>
                    <td className="px-gutter-sm py-gutter-md font-label text-label-md whitespace-nowrap">
                      <Link
                        href={`/bookings/${booking.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-primary tabular-nums hover:underline"
                      >
                        #{booking.id}
                      </Link>
                    </td>
                    <td className="px-gutter-sm py-gutter-md">
                      <div className="flex items-center gap-2 min-w-[140px]">
                        <span className="w-8 h-8 rounded-sm bg-primary-tint text-primary font-label text-label-sm flex items-center justify-center shrink-0">
                          {booking.initials}
                        </span>
                        <span className="font-label text-label-md text-on-surface">{booking.customer}</span>
                      </div>
                    </td>
                    <td className="px-gutter-sm py-gutter-md min-w-[160px]">
                      <p className="font-label text-label-md text-on-surface">{booking.listing}</p>
                      <p className="font-body text-body-sm text-muted-text">{booking.listingType}</p>
                    </td>
                    <td className="px-gutter-sm py-gutter-md font-body text-body-sm text-on-surface whitespace-nowrap">
                      {booking.partner}
                    </td>
                    <td className="px-gutter-sm py-gutter-md whitespace-nowrap">
                      <p className="font-body text-body-sm text-on-surface tabular-nums">{booking.date}</p>
                      <p className="font-body text-body-sm text-muted-text">{booking.timeSlot}</p>
                    </td>
                    <td className="px-gutter-sm py-gutter-md font-label text-label-md text-on-surface tabular-nums">
                      {formatBookingAmount(booking.amount)}
                    </td>
                    <td className="px-gutter-sm py-gutter-md">{paymentBadge(booking.paymentStatus)}</td>
                    <td className="px-gutter-sm py-gutter-md">
                      {bookingStatusBadge(booking.bookingStatus)}
                    </td>
                    <td
                      className="px-gutter-lg py-gutter-md text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Link
                        href={`/bookings/${booking.id}`}
                        className="inline-block px-gutter-sm py-1 rounded-sm font-label text-label-md text-primary hover:bg-primary-tint"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className="px-gutter-lg py-gutter-md border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-muted-text tabular-nums">
            Showing 1–{filtered.length} of {formatTabCount(total)} bookings
            {loading ? " (refreshing…)" : ""}
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <label className="flex items-center gap-gutter-sm font-label text-label-md text-muted-text">
              Rows:
              <select
                defaultValue="10"
                className="py-1 pl-2 pr-6 rounded-sm bg-surface border border-border text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
            </label>
            <nav aria-label="Table pagination" className="flex items-center gap-gutter-xs">
              <button
                type="button"
                disabled
                className="px-gutter-md py-1 rounded-sm border border-border font-label text-label-md text-muted-text opacity-50 cursor-not-allowed"
              >
                Previous
              </button>
              <button
                type="button"
                aria-current="page"
                className="px-gutter-md py-1 rounded-sm bg-primary text-on-primary font-label text-label-md tabular-nums"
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
          </div>
        </footer>
      </article>
    </div>
  );
}

function StatCard({
  label,
  value,
  footnote,
  icon: Icon,
  variant = "default",
  iconTint,
}: {
  label: string;
  value: string;
  footnote: string;
  icon: import("react").ComponentType<{ className?: string }>;
  variant?: "default" | "primary" | "lime";
  iconTint?: "success";
}) {
  return (
    <article
      className={`rounded-lg border p-gutter-lg flex flex-col justify-between gap-gutter-xs ${
        variant === "primary"
          ? "bg-primary-tint border-border"
          : variant === "lime"
            ? "bg-success-bg/40 border-border"
            : "bg-surface border-border hover:border-border-strong"
      } transition-colors`}
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <span className="font-label text-label-md font-medium text-muted-text">{label}</span>
        <span
          className={`w-7 h-7 rounded-sm flex items-center justify-center ${
            iconTint === "success"
              ? "bg-success-bg text-primary"
              : variant === "lime"
                ? "bg-accent-lime/30 text-primary"
                : "bg-surface-subtle text-primary"
          }`}
        >
          <Icon className="w-4 h-4" aria-hidden />
        </span>
      </div>
      <div>
        <p className="font-display text-display-md-mobile text-on-surface tabular-nums">{value}</p>
        <p className="font-body text-body-sm text-muted-text mt-0.5">{footnote}</p>
      </div>
    </article>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  const allLabel =
    label === "Partner"
      ? "All Partners"
      : label === "City"
        ? "All Cities"
        : label === "Listing Type"
          ? "All Types"
          : label === "Payment"
            ? "All Payments"
            : "All Statuses";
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
