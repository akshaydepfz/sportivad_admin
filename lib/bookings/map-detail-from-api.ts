import type { BookingDetail, BookingAddOnLine, PaymentBreakdown, TimelineEvent } from "@/lib/booking-detail-data";
import type { BackendBooking, BackendPartner } from "@/lib/sportivad/api-types";
import { THUMB_BADMINTON, THUMB_TREK } from "@/lib/listings-data";
import { mapBackendBooking } from "@/lib/bookings/map-from-api";
import { formatBookingAmount } from "@/lib/bookings-data";

const dateLongFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const timeFmt = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
});

function formatDateLong(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateLongFmt.format(d);
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateTimeFmt.format(d);
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return timeFmt.format(d);
}

function durationLabel(hours: number): string {
  if (!hours || hours <= 0) return "—";
  if (hours === 1) return "1 Hour";
  if (hours >= 8) return "Full Day";
  return `${hours} Hours`;
}

function checkInLabel(status: BackendBooking["status"], checkedInAt?: string | null): string {
  if (checkedInAt) return "Checked In";
  switch (status) {
    case "checked_in":
      return "Checked In";
    case "completed":
    case "no_show":
      return "Checked In (Completed)";
    case "cancelled":
      return "Not applicable";
    default:
      return "Not Checked In";
  }
}

function bookingTypeLabel(kind?: string | null): string {
  switch (kind) {
    case "event":
      return "Event";
    case "adventure":
      return "Adventure";
    default:
      return "Venue";
  }
}

function paymentBreakdownFromApi(row: BackendBooking): PaymentBreakdown {
  const b = row.amountBreakdown;
  return {
    base: b.subtotal,
    serviceFee: b.serviceFee,
    tax: b.tax,
    discount: b.discount,
    addOnsTotal: b.addonsTotal ?? 0,
    total: b.total || row.amount,
  };
}

function addOnLinesFromApi(row: BackendBooking): BookingAddOnLine[] {
  const lines = row.amountBreakdown?.addons?.length
    ? row.amountBreakdown.addons
    : row.addons;
  if (!lines?.length) return [];
  return lines.map((a) => ({
    item: a.title,
    quantity: a.quantity,
    unitPrice: a.unitPrice,
    total: a.lineTotal,
  }));
}

function timelineFromApi(row: BackendBooking, bookingPublicId: string): TimelineEvent[] {
  const events: TimelineEvent[] = [
    {
      title: "Booking created",
      time: formatDateTime(row.createdAt),
      description: `Ref #${bookingPublicId} · Customer App`,
      variant: "complete",
    },
  ];

  if (row.paymentStatus === "paid") {
    events.push({
      title: "Payment successful",
      time: formatDateTime(row.createdAt),
      description: `${row.paymentLabel || row.paymentMethod} · ${formatBookingAmount(row.amount)}`,
      variant: "complete",
    });
    events.push({
      title: "Booking confirmed",
      time: formatDateTime(row.createdAt),
      description: row.gateCode ? `Gate code ${row.gateCode} issued` : "Booking confirmed",
      variant: "complete",
    });
  }

  if (row.checkedInAt) {
    events.push({
      title: "Customer checked in",
      time: formatDateTime(row.checkedInAt),
      description: row.venueTitle,
      variant: "complete",
    });
  }

  if (row.completedAt) {
    events.push({
      title: "Booking completed",
      time: formatDateTime(row.completedAt),
      description: "Session closed",
      variant: "complete",
    });
  }

  if (row.cancelledAt) {
    events.push({
      title: "Booking cancelled",
      time: formatDateTime(row.cancelledAt),
      description: row.cancellationReason?.trim() || "Cancelled",
      variant: "complete",
    });
  }

  const upcoming =
    row.status === "upcoming" || row.status === "pending_payment" || row.status === "checked_in";
  if (upcoming && !row.completedAt && row.status !== "cancelled") {
    events.push({
      title: row.status === "checked_in" ? "In progress" : "Upcoming booking",
      time: `${formatDateLong(row.startAt)} · ${formatTime(row.startAt)}`,
      description: `Awaiting at ${row.venueTitle}`,
      variant: "upcoming",
    });
  }

  return events;
}

function thumbnailFromRow(row: BackendBooking): string {
  const cover = row.coverImageUrl?.trim();
  if (cover) return cover;
  return row.listingKind === "adventure" ? THUMB_TREK : THUMB_BADMINTON;
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "—";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

export function mapBackendBookingDetail(
  row: BackendBooking,
  partner?: BackendPartner | null
): BookingDetail {
  const booking = mapBackendBooking(row);
  const typeLabel = bookingTypeLabel(row.listingKind);
  const partnerName =
    partner?.brandDisplayName?.trim() ||
    row.partnerDisplayName?.trim() ||
    booking.partner;

  return {
    booking: {
      ...booking,
      partner: partnerName,
      partnerId: row.partnerId,
    },
    bookingTypeLabel: typeLabel,
    channel: "Customer App",
    createdOn: formatDateLong(row.createdAt),
    bookingDateLong: formatDateLong(row.startAt),
    startTime: formatTime(row.startAt),
    endTime: formatTime(row.endAt),
    duration: durationLabel(row.durationHours),
    participants: row.participantCount,
    selectedCourt: row.courtName?.trim() || "—",
    gateCode:
      row.gateCode?.trim() && row.status !== "cancelled" ? row.gateCode.trim() : null,
    checkInStatus: checkInLabel(row.status, row.checkedInAt),
    listingTitle: row.venueTitle,
    listingThumbnail: thumbnailFromRow(row),
    listingAddress: row.venueAddress?.trim() || "—",
    listingState: "—",
    customerPublicId: booking.customerId,
    customerCity: row.listingCity?.trim() ? `${row.listingCity}` : booking.city,
    customerRegistered: "—",
    partnerStatus: partner?.status === "approved" ? "Approved" : "Partner",
    partnerInitials: initialsFromName(partnerName),
    partnerContactPerson:
      partner?.ownerFullName?.trim() || partnerName,
    partnerEmail: partner?.businessEmail?.trim() || "—",
    partnerPhone:
      partner?.contactPhone?.trim() || partner?.phoneNumber?.trim() || "—",
    courtFacilityLabel: row.courtName?.trim() || "—",
    facilityNotes: row.sport?.trim() ? [`Sport: ${row.sport}`] : [],
    addOnLines: addOnLinesFromApi(row),
    timeline: timelineFromApi(row, booking.id),
    payment: paymentBreakdownFromApi(row),
    paymentProvider: row.razorpayPaymentId ? "Razorpay" : "Sportivad",
    transactionDate: formatDateLong(row.createdAt),
    razorpayOrderId: row.razorpayOrderId?.trim() || "—",
    razorpayPaymentId: row.razorpayPaymentId?.trim() || "—",
    qrValidDate: formatDateLong(row.startAt),
    checkInHistoryNote: row.checkedInAt
      ? `Checked in at ${formatDateTime(row.checkedInAt)}.`
      : `No check-in attempts recorded yet for ${booking.id}.`,
  };
}
