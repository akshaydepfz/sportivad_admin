import {
  bookings,
  formatBookingAmount,
  type Booking,
} from "@/lib/bookings-data";
import { THUMB_BADMINTON, THUMB_TREK } from "@/lib/listings-data";

export type TimelineEvent = {
  title: string;
  time: string;
  description: string;
  variant: "complete" | "upcoming";
};

export type BookingAddOnLine = {
  item: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type PaymentBreakdown = {
  base: number;
  serviceFee: number;
  tax: number;
  discount: number;
  addOnsTotal: number;
  total: number;
};

export type BookingDetail = {
  booking: Booking;
  bookingTypeLabel: string;
  channel: string;
  createdOn: string;
  bookingDateLong: string;
  startTime: string;
  endTime: string;
  duration: string;
  participants: number;
  selectedCourt: string;
  gateCode: string | null;
  checkInStatus: string;
  listingTitle: string;
  listingThumbnail: string;
  listingAddress: string;
  listingState: string;
  customerPublicId: string;
  customerCity: string;
  customerRegistered: string;
  partnerStatus: string;
  partnerInitials: string;
  partnerContactPerson: string;
  partnerEmail: string;
  partnerPhone: string;
  courtFacilityLabel: string;
  facilityNotes: string[];
  addOnLines: BookingAddOnLine[];
  timeline: TimelineEvent[];
  payment: PaymentBreakdown;
  paymentProvider: string;
  transactionDate: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  qrValidDate: string;
  checkInHistoryNote: string;
};

function splitTimeSlot(slot: string): { start: string; end: string; duration: string } {
  if (slot.includes("–")) {
    const [start, end] = slot.split("–").map((s) => s.trim());
    return { start, end, duration: "1 Hour" };
  }
  return { start: slot, end: "—", duration: slot === "Full Day" ? "Full Day" : "—" };
}

function checkInLabel(status: Booking["bookingStatus"]) {
  switch (status) {
    case "Checked In":
      return "Checked In";
    case "Completed":
      return "Checked In (Completed)";
    case "Cancelled":
      return "Not applicable";
    default:
      return "Not Checked In";
  }
}

function buildPaymentFromTotal(total: number, addOnsTotal: number): PaymentBreakdown {
  const base = Math.max(total - addOnsTotal - Math.round(total * 0.083), 0);
  const serviceFee = Math.round(base * 0.1);
  const tax = total - base - serviceFee - addOnsTotal;
  return {
    base,
    serviceFee,
    tax: Math.max(tax, 0),
    discount: 0,
    addOnsTotal,
    total,
  };
}

const smashArenaBookingDetail: BookingDetail = {
  booking: bookings[0]!,
  bookingTypeLabel: "Venue",
  channel: "Customer App",
  createdOn: "23 December 2026",
  bookingDateLong: "24 December 2026",
  startTime: "10:00 AM",
  endTime: "11:00 AM",
  duration: "1 Hour",
  participants: 2,
  selectedCourt: "Court 1",
  gateCode: "829451",
  checkInStatus: "Not Checked In",
  listingTitle: "Smash Arena – Badminton Courts",
  listingThumbnail: THUMB_BADMINTON,
  listingAddress: "Mavoor Road, Near Focus Mall, Kozhikode, Kerala 673004",
  listingState: "Kerala",
  customerPublicId: "CU-001284",
  customerCity: "Kozhikode, Kerala",
  customerRegistered: "14 Aug 2025",
  partnerStatus: "Approved",
  partnerInitials: "SA",
  partnerContactPerson: "Rahul Menon",
  partnerEmail: "ops@smasharena.in",
  partnerPhone: "+91 98470 11200",
  courtFacilityLabel: "Court 1 (BWF Synthetic)",
  facilityNotes: [
    "Non-marking court shoes required",
    "LED Floodlights included",
  ],
  addOnLines: [
    { item: "Racket Rental", quantity: 2, unitPrice: 50, total: 100 },
    { item: "Shuttle Pack", quantity: 1, unitPrice: 100, total: 100 },
  ],
  timeline: [
    {
      title: "Booking created",
      time: "23 Dec 2026, 09:30 AM",
      description: "Initiated via Customer App (iOS) · Ref #SPT-10284",
      variant: "complete",
    },
    {
      title: "Payment initiated",
      time: "23 Dec 2026, 09:31 AM",
      description: "Razorpay Order created: order_N8xxxx",
      variant: "complete",
    },
    {
      title: "Payment successful",
      time: "23 Dec 2026, 09:32 AM",
      description: `UPI payment captured (${formatBookingAmount(1200)}) · pay_N8xxxx`,
      variant: "complete",
    },
    {
      title: "Booking confirmed",
      time: "23 Dec 2026, 09:32 AM",
      description: "Court 1 locked · Gate code 829451 issued",
      variant: "complete",
    },
    {
      title: "Upcoming booking",
      time: "24 Dec 2026, 10:00 AM",
      description: "Awaiting customer check-in at Smash Arena",
      variant: "upcoming",
    },
  ],
  payment: {
    base: 1000,
    serviceFee: 100,
    tax: 100,
    discount: 0,
    addOnsTotal: 0,
    total: 1200,
  },
  paymentProvider: "Razorpay",
  transactionDate: "23 Dec 2026",
  razorpayOrderId: "order_N8xxxx",
  razorpayPaymentId: "pay_N8xxxx",
  qrValidDate: "24 December 2026",
  checkInHistoryNote: "No check-in attempts recorded yet for SPT-10284.",
};

function buildDetailFromBooking(booking: Booking): BookingDetail {
  const { start, end, duration } = splitTimeSlot(booking.timeSlot);
  const thumb = booking.listingType === "Adventure" ? THUMB_TREK : THUMB_BADMINTON;
  const addOnsTotal = 0;
  const partnerInitials = booking.partner
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return {
    booking,
    bookingTypeLabel: booking.listingType === "Venue" ? "Venue" : booking.listingType,
    channel: "Customer App",
    createdOn: booking.createdAt.split(",")[0] ?? booking.createdAt,
    bookingDateLong: booking.date,
    startTime: start,
    endTime: end,
    duration,
    participants: booking.listingType === "Event" ? 1 : 2,
    selectedCourt: booking.facility?.split("(")[0]?.trim() ?? "—",
    gateCode: booking.bookingStatus === "Upcoming" ? String(800000 + Number(booking.id.slice(-3))) : null,
    checkInStatus: checkInLabel(booking.bookingStatus),
    listingTitle: booking.listing,
    listingThumbnail: thumb,
    listingAddress: `${booking.city}, Kerala`,
    listingState: "Kerala",
    customerPublicId: booking.customerId,
    customerCity: `${booking.city}, Kerala`,
    customerRegistered: "—",
    partnerStatus: "Approved",
    partnerInitials,
    partnerContactPerson: booking.partner,
    partnerEmail: "ops@partner.in",
    partnerPhone: "+91 90000 00000",
    courtFacilityLabel: booking.facility ?? "—",
    facilityNotes: [],
    addOnLines: [],
    timeline: [
      {
        title: "Booking created",
        time: booking.createdAt,
        description: `Ref #${booking.id} · Customer App`,
        variant: "complete",
      },
      {
        title: `${booking.bookingStatus} booking`,
        time: `${booking.date} · ${booking.timeSlot}`,
        description: `${booking.listing} · ${booking.partner}`,
        variant: booking.bookingStatus === "Upcoming" ? "upcoming" : "complete",
      },
    ],
    payment: buildPaymentFromTotal(booking.amount, addOnsTotal),
    paymentProvider: "Razorpay",
    transactionDate: booking.date,
    razorpayOrderId: "order_N8xxxx",
    razorpayPaymentId: booking.paymentStatus === "Paid" ? "pay_N8xxxx" : "—",
    qrValidDate: booking.date,
    checkInHistoryNote: `No check-in attempts recorded yet for ${booking.id}.`,
  };
}

export function getBookingDetail(bookingId: string): BookingDetail | null {
  if (bookingId === "SPT-10284") return smashArenaBookingDetail;
  const booking = bookings.find((b) => b.id === bookingId);
  if (!booking) return null;
  return buildDetailFromBooking(booking);
}

export function getAllBookingIds(): string[] {
  return bookings.map((b) => b.id);
}