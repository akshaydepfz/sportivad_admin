import type {
  BackendAdminCustomerItem,
  BackendCustomerListCounts,
} from "@/lib/sportivad/api-types";
import {
  customerStats,
  customerTabCounts,
  type Customer,
  type CustomerStatus,
  type CustomerTab,
} from "@/lib/customers-data";

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "—";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateFmt.format(d);
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateTimeFmt.format(d);
}

export function displayCustomerId(userId: string): string {
  const clean = userId.replace(/-/g, "").toUpperCase();
  if (clean.length >= 5) return `CUS-${clean.slice(0, 5)}`;
  return userId;
}

function regPeriodFromDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "unknown";
  const y = d.getFullYear();
  const m = d.getMonth();
  if (m < 3) return `${y}-q1`;
  if (m < 6) return `${y}-q2`;
  return `${y}-h2`;
}

function customerStatus(row: BackendAdminCustomerItem): CustomerStatus {
  if (row.accountStatus === "suspended") return "Suspended";
  if (row.profileCompleted || row.bookingCount > 0) return "Active";
  return "Inactive";
}

export function mapBackendCustomer(row: BackendAdminCustomerItem): Customer {
  const name = row.fullName?.trim() || "Customer";
  const lastActive = row.lastBookingAt
    ? formatDate(row.lastBookingAt)
    : formatDate(row.updatedAt);

  return {
    id: row.id,
    name,
    initials: initialsFromName(name),
    phone: row.phoneNumber?.trim() || "—",
    email: row.email?.trim() || "—",
    city: row.city?.trim() || "—",
    bookings: row.bookingCount,
    spent: row.totalSpent,
    regDate: formatDate(row.createdAt),
    regPeriod: regPeriodFromDate(row.createdAt),
    lastActive,
    status: customerStatus(row),
  };
}

export function customerTabToApiStatus(tab: CustomerTab): string | undefined {
  switch (tab) {
    case "All":
      return undefined;
    case "Active":
      return "active";
    case "Inactive":
      return "inactive";
    case "Suspended":
      return "suspended";
    default:
      return undefined;
  }
}

export function mapCustomerTabCounts(
  counts: BackendCustomerListCounts
): Record<CustomerTab, number> {
  return {
    All: counts.all,
    Active: counts.active,
    Inactive: counts.inactive,
    Suspended: counts.suspended,
  };
}

export function mapCustomerStats(counts: BackendCustomerListCounts): typeof customerStats {
  const withBookingsPct =
    counts.all > 0 ? ((counts.withBookings / counts.all) * 100).toFixed(1) : "0.0";

  return {
    total: {
      value: counts.all.toLocaleString("en-IN"),
      footnote: "Live from Sportivad API",
    },
    active: {
      value: counts.active.toLocaleString("en-IN"),
      footnote: "Active accounts",
    },
    newThisMonth: {
      value: counts.newThisMonth.toLocaleString("en-IN"),
      footnote: "Registered this month",
    },
    withBookings: {
      value: counts.withBookings.toLocaleString("en-IN"),
      footnote: `${withBookingsPct}% of total customers`,
    },
  };
}

export { formatDateTime };