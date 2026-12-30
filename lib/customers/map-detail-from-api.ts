import type {
  BackendAdminCustomerBookingRow,
  BackendBookingStatus,
  BackendCustomerDetail,
  BackendPaymentStatus,
} from "@/lib/sportivad/api-types";
import type {
  CustomerBookingRow,
  CustomerDetail,
  CustomerPaymentRow,
} from "@/lib/customer-detail-data";
import { formatCustomerSpend } from "@/lib/customer-detail-data";
import {
  displayCustomerId,
  formatDateTime,
  mapBackendCustomer,
} from "@/lib/customers/map-from-api";

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateFmt.format(d);
}

function formatPaymentMethod(method: string): string {
  const m = method.trim().toLowerCase();
  if (m === "upi") return "UPI";
  if (m === "card") return "Card";
  if (m === "pay_at_venue") return "Pay at venue";
  if (m === "online") return "Online";
  return method || "—";
}

function mapBookingRowStatus(status: BackendBookingStatus): CustomerBookingRow["status"] {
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

function mapBookingRow(row: BackendAdminCustomerBookingRow): CustomerBookingRow {
  return {
    id: row.bookingId || row.id,
    listing: row.venueTitle?.trim() || "Listing",
    listingType: "Venue",
    partner: row.partnerId ? `Partner ${row.partnerId.slice(0, 8)}` : "Partner",
    date: formatDate(row.startAt),
    amount: row.amount,
    paymentMethod: formatPaymentMethod(row.paymentMethod),
    status: mapBookingRowStatus(row.status),
  };
}

function paymentStatusLabel(status: BackendPaymentStatus): CustomerPaymentRow["status"] {
  switch (status) {
    case "paid":
      return "Successful";
    case "pending":
      return "Pending";
    case "failed":
    default:
      return "Failed";
  }
}

function paymentsFromBookings(rows: BackendAdminCustomerBookingRow[]): CustomerPaymentRow[] {
  return rows
    .filter((b) => b.paymentStatus === "paid" || b.paymentStatus === "pending")
    .map((b) => ({
      txnId: b.id.slice(0, 12).toUpperCase(),
      bookingId: b.bookingId || b.id,
      amount: b.amount,
      method: formatPaymentMethod(b.paymentMethod),
      gateway: "Razorpay",
      date: formatDateTime(b.startAt),
      status: paymentStatusLabel(b.paymentStatus),
    }));
}

export function mapBackendCustomerDetail(payload: BackendCustomerDetail): CustomerDetail {
  const customer = mapBackendCustomer(payload.customer);
  const bookingRows = payload.bookings.map(mapBookingRow);
  const payments = paymentsFromBookings(payload.bookings);
  const successfulPayments = payload.bookings.filter((b) => b.paymentStatus === "paid").length;
  const avg =
    customer.bookings > 0
      ? formatCustomerSpend(Math.round(customer.spent / customer.bookings))
      : "₹0";

  const lastActive = payload.customer.lastBookingAt
    ? formatDateTime(payload.customer.lastBookingAt)
    : formatDateTime(payload.customer.updatedAt);

  const activity: CustomerDetail["activity"] = [
    ...bookingRows.slice(0, 3).map((b) => ({
      title: `Booking ${b.status.toLowerCase()} — ${b.listing}`,
      time: b.date,
    })),
    {
      title: "Registered on Sportivad",
      time: formatDateTime(payload.customer.createdAt),
    },
  ];

  return {
    customer,
    verified: payload.customer.profileCompleted,
    phone: customer.phone,
    email: customer.email,
    state: "—",
    country: "India",
    joinedLabel: `Joined ${customer.regDate}`,
    joinedAt: formatDateTime(payload.customer.createdAt),
    lastActiveLabel: `Last active: ${lastActive}`,
    completedBookings: payload.completedBookings,
    cancelledBookings: payload.cancelledBookings,
    averageBookingValue: avg,
    spendVenuesPct: 100,
    spendEventsPct: 0,
    successfulPayments,
    bookingListTotal: customer.bookings,
    recentBookings: bookingRows.slice(0, 5),
    allBookings: bookingRows,
    payments,
    wishlist: [],
    coPlayerMatches: [],
    activity,
  };
}

export { displayCustomerId };