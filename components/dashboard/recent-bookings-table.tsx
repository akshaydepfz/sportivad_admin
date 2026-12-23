"use client";

import { useMemo, useState } from "react";
import { MoreHorizontal, Search } from "lucide-react";
import type { BookingRow } from "@/lib/dashboard-data";
import { recentBookings } from "@/lib/dashboard-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function paymentBadge(status: BookingRow["paymentStatus"]) {
  if (status === "Refunded") {
    return (
      <Badge variant="warning" dot>
        Refunded
      </Badge>
    );
  }
  return (
    <Badge variant="success" dot>
      Paid
    </Badge>
  );
}

function bookingBadge(status: BookingRow["bookingStatus"]) {
  switch (status) {
    case "Completed":
      return <Badge variant="primary">Completed</Badge>;
    case "Cancelled":
      return <Badge variant="error" dot>Cancelled</Badge>;
    case "Checked In":
      return <Badge variant="lime">Checked In</Badge>;
    default:
      return <Badge variant="neutral">Upcoming</Badge>;
  }
}

export function RecentBookingsTable() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const rows = useMemo(() => {
    return recentBookings.filter((row) => {
      const matchesQuery =
        !query.trim() ||
        [row.id, row.customer, row.venue].some((v) =>
          v.toLowerCase().includes(query.toLowerCase()),
        );
      const matchesStatus =
        statusFilter === "All" || row.bookingStatus === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [query, statusFilter]);

  return (
    <section aria-label="Recent bookings">
      <article className="bg-surface border border-border rounded-lg overflow-hidden">
        <header className="px-gutter-xl py-gutter-lg border-b border-border flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
          <div>
            <h2 className="font-title text-title-sm text-on-surface">Recent Bookings</h2>
            <p className="font-body text-body-sm text-muted-text">
              Latest transactions across the platform.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search bookings..."
                aria-label="Search bookings"
                className="pl-8 pr-3 py-1.5 rounded-sm bg-background border border-border text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-48 sm:w-56"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter bookings by status"
              className="py-1.5 pl-3 pr-8 rounded-sm bg-surface border border-border font-label text-label-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="All">All statuses</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Completed">Completed</option>
              <option value="Checked In">Checked In</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <Button variant="secondary">View All</Button>
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[960px]">
            <thead>
              <tr className="border-b border-border bg-surface-subtle">
                {[
                  "Booking ID",
                  "Customer",
                  "Venue / Event",
                  "Booking Date",
                  "Amount",
                  "Payment Status",
                  "Booking Status",
                  "Actions",
                ].map((col) => (
                  <th
                    key={col}
                    scope="col"
                    className={`px-gutter-lg py-gutter-md font-label text-label-md text-muted-text first:pl-gutter-xl last:pr-gutter-xl ${
                      col === "Actions" ? "text-right" : ""
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-background transition-colors duration-(--duration-state-change)"
                >
                  <td className="px-gutter-xl py-gutter-md font-label text-label-lg text-primary tabular-nums">
                    {row.id}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface">
                    {row.customer}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface">
                    {row.venue}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-muted-text tabular-nums">
                    {row.date}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-label text-label-lg text-on-surface tabular-nums">
                    {row.amount}
                  </td>
                  <td className="px-gutter-lg py-gutter-md">{paymentBadge(row.paymentStatus)}</td>
                  <td className="px-gutter-lg py-gutter-md">{bookingBadge(row.bookingStatus)}</td>
                  <td className="px-gutter-xl py-gutter-md text-right">
                    <button
                      type="button"
                      aria-label={`Actions for ${row.id}`}
                      className="p-1.5 rounded-sm text-muted-text hover:text-on-surface hover:bg-surface-subtle"
                    >
                      <MoreHorizontal className="w-4 h-4" aria-hidden />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className="px-gutter-xl py-gutter-md border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-muted-text tabular-nums">
            Showing 1–{rows.length} of 12,840 bookings
          </p>
          <nav aria-label="Table pagination" className="flex items-center gap-gutter-xs">
            <button
              type="button"
              disabled
              className="px-gutter-md py-1 rounded-sm border border-border font-label text-label-md text-muted-text opacity-50 cursor-not-allowed"
            >
              Previous
            </button>
            {[1, 2, 3].map((page) => (
              <button
                key={page}
                type="button"
                aria-current={page === 1 ? "page" : undefined}
                className={`px-gutter-md py-1 rounded-sm font-label text-label-md tabular-nums ${
                  page === 1
                    ? "bg-primary text-on-primary"
                    : "border border-border text-on-surface hover:bg-surface-subtle"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              className="px-gutter-md py-1 rounded-sm border border-border font-label text-label-md text-on-surface hover:bg-surface-subtle"
            >
              Next
            </button>
          </nav>
        </footer>
      </article>
    </section>
  );
}