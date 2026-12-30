import type {
  BackendAdminBookingItem,
  BackendBookingListCounts,
  BackendBookingStatus,
  BackendPaymentStatus,
} from "@/lib/sportivad/api-types";
import {
  bookingStats,
  bookingTabCounts,
  type Booking,
  type BookingStatus,
  type BookingTab,
  type PaymentStatus,
} from "@/lib/bookings-data";

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const timeFmt = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
});

const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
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

function formatTimeRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "—";
  return `${timeFmt.format(start)} – ${timeFmt.format(end)}`;
}

function formatCreated(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateTimeFmt.format(d);
}

function mapBookingStatus(status: BackendBookingStatus): BookingStatus {
  switch (status) {
    case "checked_in":
      return "Checked In";
    case "completed":
    case "no_show":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    case "upcoming":
    case "pending_payment":
    default:
      return "Upcoming";
  }
}

function mapPaymentStatus(status: BackendPaymentStatus, bookingStatus: BackendBookingStatus): PaymentStatus {
  switch (status) {
    case "paid":
      return "Paid";
    case "refunded":
      return "Refunded";
    case "pending":
      return bookingStatus === "cancelled" ? "Refund Pending" : "Failed";
    case "failed":
    default:
      return "Failed";
  }
}

function mapListingType(kind?: string | null): Booking["listingType"] {
  switch (kind) {
    case "event":
      return "Event";
    case "adventure":
      return "Adventure";
    default:
      return "Venue";
  }
}

function formatPaymentMethod(method: string): string {
  const m = method.trim().toLowerCase();
  if (m === "upi") return "UPI";
  if (m === "card") return "Card";
  if (m === "pay_at_venue") return "Pay at venue";
  if (m === "online") return "Online";
  return method || "—";
}

function displayCustomerId(userId: string): string {
  const clean = userId.replace(/-/g, "").toUpperCase();
  if (clean.length >= 5) return `CUS-${clean.slice(0, 5)}`;
  return userId;
}

export function mapBackendBooking(row: BackendAdminBookingItem): Booking {
  const partner =
    row.partnerDisplayName?.trim() || row.venueTitle?.trim() || "Partner";
  const listingTitle = row.venueTitle?.trim() || "Listing";
  const city = row.listingCity?.trim() || "—";
  const listingId = row.listingId?.trim() || row.venueId;

  return {
    id: row.bookingId || row.id,
    customer: row.customerName,
    email: row.customerEmail?.trim() || "—",
    phone: row.customerPhone,
    customerId: displayCustomerId(row.userId),
    initials: initialsFromName(row.customerName),
    listing: listingTitle,
    listingId,
    listingType: mapListingType(row.listingKind),
    partner,
    partnerId: row.partnerId,
    city,
    date: formatDate(row.startAt),
    timeSlot: formatTimeRange(row.startAt, row.endAt),
    amount: row.amount,
    paymentStatus: mapPaymentStatus(row.paymentStatus, row.status),
    bookingStatus: mapBookingStatus(row.status),
    paymentMethod: formatPaymentMethod(row.paymentMethod),
    createdAt: formatCreated(row.createdAt),
    facility: row.courtName?.trim() || undefined,
  };
}

export function bookingTabToApiStatus(tab: BookingTab): string | undefined {
  switch (tab) {
    case "All":
      return undefined;
    case "Upcoming":
      return "upcoming";
    case "Checked In":
      return "checked_in";
    case "Completed":
      return "completed";
    case "Cancelled":
      return "cancelled";
    default:
      return undefined;
  }
}

export function mapBookingTabCounts(counts: BackendBookingListCounts): Record<BookingTab, number> {
  return {
    All: counts.all,
    Upcoming: counts.upcoming,
    "Checked In": counts.checkedIn,
    Completed: counts.completed,
    Cancelled: counts.cancelled,
  };
}

export function mapBookingStats(counts: BackendBookingListCounts): typeof bookingStats {
  return {
    total: {
      value: counts.all.toLocaleString("en-IN"),
      footnote: "Live from Sportivad API",
    },
    upcoming: {
      value: counts.upcoming.toLocaleString("en-IN"),
      footnote: "Scheduled sessions",
    },
    completed: {
      value: counts.completed.toLocaleString("en-IN"),
      footnote:
        counts.all > 0
          ? `${((counts.completed / counts.all) * 100).toFixed(1)}% rate`
          : "0% rate",
    },
    checkedIn: {
      value: counts.checkedIn.toLocaleString("en-IN"),
      footnote: "On venue now",
    },
    cancelled: {
      value: counts.cancelled.toLocaleString("en-IN"),
      footnote: "All time",
    },
  };
}