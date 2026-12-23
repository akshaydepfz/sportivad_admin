"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Download,
  LogIn,
  Search,
  XCircle,
} from "lucide-react";
import {
  type Booking,
  type BookingTab,
  bookingStats,
  bookingTabCounts,
  bookings,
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

export function BookingsManagement() {
  const [activeTab, setActiveTab] = useState<BookingTab>("All");
  const [search, setSearch] = useState("");
  const [partner, setPartner] = useState("All");
  const [city, setCity] = useState("All");
  const [listingType, setListingType] = useState("All");
  const [paymentStatus, setPaymentStatus] = useState("All");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detailId, setDetailId] = useState<string | null>("SPT-10284");

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (activeTab !== "All" && b.bookingStatus !== activeTab) return false;
      if (bookingStatusFilter !== "All" && b.bookingStatus !== bookingStatusFilter) return false;
      if (paymentStatus !== "All" && b.paymentStatus !== paymentStatus) return false;
      if (listingType !== "All" && b.listingType !== listingType) return false;
      if (partner !== "All" && b.partner !== partner) return false;
      if (city !== "All" && b.city !== city) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        b.id.toLowerCase().includes(q) ||
        b.customer.toLowerCase().includes(q) ||
        b.listing.toLowerCase().includes(q) ||
        b.partner.toLowerCase().includes(q)
      );
    });
  }, [activeTab, search, partner, city, listingType, paymentStatus, bookingStatusFilter]);

  const detail = bookings.find((b) => b.id === detailId) ?? null;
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
          <Button variant="secondary" className="py-gutter-sm text-label-lg">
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
          value={bookingStats.total.value}
          footnote={bookingStats.total.footnote}
          icon={CalendarCheck}
        />
        <StatCard
          label="Upcoming"
          value={bookingStats.upcoming.value}
          footnote={bookingStats.upcoming.footnote}
          icon={Clock}
          variant="primary"
        />
        <StatCard
          label="Completed"
          value={bookingStats.completed.value}
          footnote={bookingStats.completed.footnote}
          icon={CheckCircle2}
          iconTint="success"
        />
        <StatCard
          label="Checked In"
          value={bookingStats.checkedIn.value}
          footnote={bookingStats.checkedIn.footnote}
          icon={LogIn}
          variant="lime"
        />
        <StatCard
          label="Cancelled"
          value={bookingStats.cancelled.value}
          footnote={bookingStats.cancelled.footnote}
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
                  {formatTabCount(bookingTabCounts[tab.id])}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {detail ? (
        <article className="bg-surface border border-border rounded-lg p-gutter-xl space-y-gutter-lg">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-gutter-lg">
            <div>
              <p className="font-label text-label-lg text-primary tabular-nums">#{detail.id}</p>
              <div className="flex flex-wrap items-center gap-gutter-sm mt-1">
                {bookingStatusBadge(detail.bookingStatus)}
                {paymentBadge(detail.paymentStatus)}
              </div>
              <p className="font-body text-body-sm text-muted-text mt-gutter-sm">
                Created {detail.createdAt}
              </p>
            </div>
            <div className="flex flex-wrap gap-gutter-sm items-center">
              <Link
                href={`/bookings/${detail.id}`}
                className="inline-flex items-center font-label text-label-md text-primary hover:underline"
              >
                View full details
              </Link>
              <Button variant="secondary" className="text-danger-accent text-label-md py-1.5">
                Cancel Booking
              </Button>
              <Button variant="secondary" className="text-label-md py-1.5">
                Issue Refund
              </Button>
              <Button variant="secondary" className="text-label-md py-1.5">
                Download Invoice
              </Button>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-gutter-xl">
            <div className="space-y-gutter-md">
              <h3 className="font-headline text-headline-md text-on-surface">Customer Information</h3>
              <p className="font-label text-label-md text-muted-text tabular-nums">{detail.customerId}</p>
              <div className="flex items-center gap-gutter-md">
                <span className="w-10 h-10 rounded-sm bg-primary-tint text-primary font-label text-label-lg flex items-center justify-center">
                  {detail.initials}
                </span>
                <div>
                  <p className="font-label text-label-lg text-on-surface">{detail.customer}</p>
                  <p className="font-body text-body-sm text-muted-text">{detail.email}</p>
                  <p className="font-body text-body-sm text-muted-text">{detail.phone}</p>
                </div>
              </div>
              <button type="button" className="font-label text-label-md text-primary hover:underline">
                View Customer Profile
              </button>
            </div>
            <div className="space-y-gutter-md">
              <h3 className="font-headline text-headline-md text-on-surface">Listing Information</h3>
              <DlItem label="Listing" value={detail.listing} />
              <DlItem label="Listing ID" value={detail.listingId} link={`/listings/${detail.listingId}`} />
              <DlItem label="Partner" value={detail.partner} />
              <DlItem label="City" value={detail.city} />
              <DlItem label="Facility" value={detail.facility ?? "—"} />
              <DlItem label="Slot" value={`${detail.date} · ${detail.timeSlot}`} />
              <DlItem label="Amount" value={formatBookingAmount(detail.amount)} highlight />
              <DlItem label="Payment" value={`${detail.paymentMethod} · ${detail.paymentStatus}`} />
            </div>
          </div>
        </article>
      ) : null}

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
              <Button variant="secondary" className="py-1.5 text-label-md">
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

        <div className="overflow-x-auto">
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
              {filtered.map((booking) => {
                const isActive = detailId === booking.id;
                return (
                  <tr
                    key={booking.id}
                    onClick={() => setDetailId(booking.id)}
                    className={`transition-colors cursor-pointer ${
                      isActive ? "bg-primary-tint/50" : "hover:bg-surface-subtle/40"
                    }`}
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
                );
              })}
            </tbody>
          </table>
        </div>

        <footer className="px-gutter-lg py-gutter-md border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-muted-text tabular-nums">
            Showing 1–{Math.min(10, filtered.length)} of {formatTabCount(bookingTabCounts.All)} bookings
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

function DlItem({
  label,
  value,
  link,
  highlight,
}: {
  label: string;
  value: string;
  link?: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <dt className="font-label text-label-md text-muted-text">{label}</dt>
      <dd
        className={`font-body text-body-md mt-0.5 ${highlight ? "text-primary font-medium tabular-nums" : "text-on-surface"}`}
      >
        {link ? (
          <Link href={link} className="text-primary hover:underline tabular-nums">
            {value}
          </Link>
        ) : (
          value
        )}
      </dd>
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
