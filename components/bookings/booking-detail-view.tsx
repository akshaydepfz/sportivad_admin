"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  Download,
  ExternalLink,
  QrCode,
} from "lucide-react";
import { ListingCoverImage } from "@/components/listings/listing-cover-image";
import type { BookingDetail } from "@/lib/booking-detail-data";
import { downloadBookingInvoice } from "@/lib/export/booking-invoice";
import { formatBookingAmount } from "@/lib/bookings-data";
import { displayPartnerId } from "@/lib/partners/map-from-api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function bookingStatusBadge(status: BookingDetail["booking"]["bookingStatus"]) {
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

function paymentBadge(status: BookingDetail["booking"]["paymentStatus"]) {
  switch (status) {
    case "Paid":
      return (
        <Badge variant="success" dot>
          Paid
        </Badge>
      );
    case "Refunded":
      return <Badge variant="neutral" dot>Refunded</Badge>;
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

export function BookingDetailView({
  detail,
  source = "mock",
}: {
  detail: BookingDetail;
  source?: "api" | "mock";
}) {
  const router = useRouter();
  const { booking } = detail;
  const [showGatewayLogs, setShowGatewayLogs] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const canCancel =
    booking.bookingStatus !== "Cancelled" &&
    booking.bookingStatus !== "Completed" &&
    booking.bookingStatus !== "Checked In";

  async function handleCancelBooking() {
    const reason = cancelReason.trim();
    if (!reason) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(booking.id)}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        throw new Error(payload?.error ?? "Failed to cancel booking");
      }
      setCancelOpen(false);
      setCancelReason("");
      router.refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Failed to cancel booking");
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl mx-auto space-y-gutter-xl pb-section">
      <Link
        href="/bookings"
        className="inline-flex items-center gap-gutter-sm font-label text-label-lg text-muted-text hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden />
        Back to All Bookings
      </Link>

      {source === "mock" ? (
        <p className="font-label text-label-sm text-amber-accent">
          Showing mock booking detail — sign in with a configured API for live data.
        </p>
      ) : null}

      <section className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-gutter-xl border-b border-border space-y-gutter-lg">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-gutter-lg">
            <div className="min-w-0">
              <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
                Booking #{booking.id}
              </h1>
              <div className="flex flex-wrap items-center gap-gutter-sm mt-gutter-sm">
                {bookingStatusBadge(booking.bookingStatus)}
                {paymentBadge(booking.paymentStatus)}
              </div>
              <p className="font-body text-body-sm text-muted-text mt-gutter-sm">
                Created on: {detail.createdOn} · Booking type: {detail.bookingTypeLabel} Booking ·
                Channel: {detail.channel}
              </p>
            </div>
            <div className="flex flex-wrap gap-gutter-sm shrink-0">
              {canCancel ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="text-danger-accent border-danger-accent/40 text-label-md"
                  disabled={actionLoading}
                  onClick={() => {
                    setActionError(null);
                    setCancelOpen(true);
                  }}
                >
                  Cancel Booking
                </Button>
              ) : null}
              <Button
                type="button"
                variant="secondary"
                className="text-label-md"
                onClick={() => downloadBookingInvoice(detail)}
              >
                <Download className="w-4 h-4" aria-hidden />
                Download Invoice
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md p-gutter-md rounded-md bg-surface-subtle border border-border">
            <SummaryStat label="Total Amount" value={formatBookingAmount(detail.payment.total)} highlight />
            <SummaryStat label="Payment Status" value={booking.paymentStatus} />
            <SummaryStat label="Booking Date" value={booking.date} />
            <SummaryStat label="Check-in Status" value={detail.checkInStatus} />
          </div>
        </div>

        <div className="lg:grid lg:grid-cols-3 lg:divide-x divide-border">
          <div className="lg:col-span-2 p-gutter-xl space-y-gutter-xl">
            <InfoSection title="Booking Information" subtitle={`Ref: ${booking.id}`}>
              <dl className="grid sm:grid-cols-2 gap-x-gutter-xl gap-y-gutter-md font-body text-body-sm">
                <Dl label="Booking ID" value={booking.id} mono />
                <Dl label="Booking Type" value={detail.bookingTypeLabel} />
                <Dl label="Booking Date" value={detail.bookingDateLong} />
                <Dl label="Start Time" value={detail.startTime} />
                <Dl label="End Time" value={detail.endTime} />
                <Dl label="Duration" value={detail.duration} />
                <Dl label="Participants" value={String(detail.participants)} />
                <Dl label="Selected Court" value={detail.selectedCourt} />
                <Dl label="Booking Status" value={booking.bookingStatus} />
                <Dl label="Gate Code" value={detail.gateCode ?? "—"} mono highlight />
              </dl>
            </InfoSection>

            <InfoSection
              title="Listing Information"
              action={
                <Link
                  href={`/listings/${booking.listingId}`}
                  className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
                >
                  View Listing Details
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden />
                </Link>
              }
            >
              <div className="flex gap-gutter-lg">
                <ListingCoverImage
                  src={detail.listingThumbnail}
                  alt=""
                  className="w-24 h-[4.5rem] rounded-md"
                />
                <div className="min-w-0 space-y-1">
                  <h3 className="font-headline text-headline-sm text-on-surface">{detail.listingTitle}</h3>
                  <p className="font-label text-label-md text-primary tabular-nums">{booking.listingId}</p>
                  <p className="font-body text-body-sm text-muted-text">
                    {booking.listingType === "Venue"
                      ? "Sports Venue"
                      : booking.listingType}{" "}
                    · {booking.city}, {detail.listingState}
                  </p>
                  <p className="font-body text-body-sm text-on-surface">{detail.listingAddress}</p>
                </div>
              </div>
            </InfoSection>

            <InfoSection title="Customer Information">
              <p className="font-label text-label-md text-muted-text tabular-nums">{detail.customerPublicId}</p>
              <div className="flex items-center gap-gutter-md mt-gutter-md">
                <span className="w-12 h-12 rounded-md bg-primary-tint text-primary font-label text-label-lg flex items-center justify-center">
                  {booking.initials}
                </span>
                <div>
                  <p className="font-label text-label-lg text-on-surface">{booking.customer}</p>
                  <p className="font-body text-body-sm text-muted-text">{booking.email}</p>
                </div>
              </div>
              <dl className="mt-gutter-lg grid sm:grid-cols-2 gap-gutter-md font-body text-body-sm">
                <Dl label="Phone" value={booking.phone} />
                <Dl label="City" value={detail.customerCity} />
                <Dl label="Registered" value={detail.customerRegistered} />
              </dl>
              <button type="button" className="mt-gutter-md font-label text-label-md text-primary hover:underline">
                View Customer Profile
              </button>
            </InfoSection>

            <InfoSection title="Partner Information">
              <div className="flex items-start gap-gutter-md">
                <span className="w-12 h-12 rounded-md bg-secondary text-on-secondary font-label text-label-lg flex items-center justify-center shrink-0">
                  {detail.partnerInitials}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <p className="font-label text-label-lg text-on-surface">{booking.partner}</p>
                    <Badge variant="success" dot>
                      {detail.partnerStatus}
                    </Badge>
                  </div>
                  <p
                    className="font-label text-label-md text-primary tabular-nums mt-0.5"
                    title={booking.partnerId}
                  >
                    {displayPartnerId(booking.partnerId)}
                  </p>
                </div>
              </div>
              <dl className="mt-gutter-lg grid sm:grid-cols-2 gap-gutter-md font-body text-body-sm">
                <Dl label="Contact Person" value={detail.partnerContactPerson} />
                <Dl label="Business Email" value={detail.partnerEmail} />
                <Dl label="Contact Number" value={detail.partnerPhone} />
              </dl>
              <Link
                href={`/partners/${booking.partnerId}`}
                className="inline-block mt-gutter-md font-label text-label-md text-primary hover:underline"
              >
                View Partner Profile
              </Link>
            </InfoSection>

            <InfoSection title="Add-ons & Facilities">
              <p className="font-body text-body-sm text-on-surface">
                <span className="text-muted-text">Selected Court:</span> {detail.courtFacilityLabel}
              </p>
              {detail.addOnLines.length > 0 ? (
                <table className="w-full mt-gutter-lg text-left font-body text-body-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-text">
                      <th className="pb-gutter-sm font-label text-label-sm">Item</th>
                      <th className="pb-gutter-sm font-label text-label-sm">Quantity</th>
                      <th className="pb-gutter-sm font-label text-label-sm">Unit Price</th>
                      <th className="pb-gutter-sm font-label text-label-sm text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {detail.addOnLines.map((row) => (
                      <tr key={row.item}>
                        <td className="py-gutter-sm text-on-surface">{row.item}</td>
                        <td className="py-gutter-sm tabular-nums">{row.quantity}</td>
                        <td className="py-gutter-sm tabular-nums">{formatBookingAmount(row.unitPrice)}</td>
                        <td className="py-gutter-sm tabular-nums text-right">
                          {formatBookingAmount(row.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
              <ul className="mt-gutter-md space-y-1 font-body text-body-sm text-muted-text list-disc pl-5">
                {detail.facilityNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </InfoSection>

            <section
              aria-label="Booking timeline"
              className="bg-surface border border-border rounded-lg p-gutter-xl space-y-gutter-lg"
            >
              <div className="flex items-center justify-between border-b border-border pb-gutter-md">
                <h2 className="font-headline text-headline-md text-on-surface">Booking Timeline</h2>
                <button
                  type="button"
                  onClick={() => setShowGatewayLogs((v) => !v)}
                  className="font-label text-label-md text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                >
                  {showGatewayLogs ? "Hide Gateway Logs" : "Show Gateway Logs"}
                </button>
              </div>
              <ol className="space-y-gutter-lg border-l-2 border-border ml-2.5 pl-gutter-xl">
                {detail.timeline.map((event) => (
                  <li key={`${event.title}-${event.time}`} className="relative">
                    <span
                      className={`absolute -left-[29px] top-0.5 w-5 h-5 rounded-full border flex items-center justify-center ${
                        event.variant === "complete"
                          ? "bg-success-bg border-primary/30 text-primary"
                          : "bg-amber-bg border-amber-border text-amber-accent"
                      }`}
                    >
                      {event.variant === "complete" ? (
                        <Check className="w-3 h-3" aria-hidden />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-amber-accent" aria-hidden />
                      )}
                    </span>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-label text-label-lg text-on-surface">{event.title}</p>
                      <span className="font-label text-label-sm text-muted-text tabular-nums">
                        {event.time}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-muted-text mt-0.5">{event.description}</p>
                  </li>
                ))}
              </ol>
              {showGatewayLogs ? (
                <pre className="p-gutter-md rounded-md bg-surface-subtle border border-border font-mono text-xs text-muted-text overflow-x-auto">
                  {`[09:31:02] razorpay.orders.create → 200 OK\n[09:32:18] razorpay.payments.capture → ${detail.razorpayPaymentId}\n[09:32:19] sportivad.bookings.confirm → ${booking.id}`}
                </pre>
              ) : null}
            </section>

            <section aria-label="Payment summary" className="bg-surface border border-border rounded-lg p-gutter-xl space-y-gutter-lg">
              <div className="flex items-center justify-between border-b border-border pb-gutter-md">
                <h2 className="font-headline text-headline-md text-on-surface">Payment Summary</h2>
                {paymentBadge(booking.paymentStatus)}
              </div>
              <div className="space-y-2 font-body text-body-sm">
                <Row label="Base Booking Amount" value={formatBookingAmount(detail.payment.base)} />
                <Row label="Service Fee" value={formatBookingAmount(detail.payment.serviceFee)} />
                <Row label="Tax" value={formatBookingAmount(detail.payment.tax)} />
                <Row label="Discount" value={formatBookingAmount(detail.payment.discount)} />
                <Row label="Add-ons" value={formatBookingAmount(detail.payment.addOnsTotal)} />
              </div>
              <div className="p-gutter-md rounded-md bg-primary-tint text-on-primary-tint flex items-center justify-between">
                <span className="font-label text-label-lg">Total Amount</span>
                <span className="font-headline text-headline-md tabular-nums">
                  {formatBookingAmount(detail.payment.total)}
                </span>
              </div>
              <div className="pt-gutter-sm border-t border-border space-y-2 font-body text-body-sm">
                <Row label="Payment Status" value={booking.paymentStatus} valueClass="font-label text-label-md text-primary" />
                <Row label="Payment Method" value={booking.paymentMethod} />
                <Row label="Payment Provider" value={detail.paymentProvider} />
                <Row label="Transaction Date" value={detail.transactionDate} />
                <Row label="Razorpay Order ID" value={detail.razorpayOrderId} mono />
                <Row label="Razorpay Payment ID" value={detail.razorpayPaymentId} mono />
              </div>
              <Button variant="secondary" className="w-full text-label-md">
                View Transaction Details
              </Button>
            </section>
          </div>

          <aside className="p-gutter-xl space-y-gutter-xl">
            <section aria-label="QR check-in" className="bg-surface border border-border rounded-lg p-gutter-xl space-y-gutter-lg">
              <h2 className="font-headline text-headline-md text-on-surface">QR Check-in</h2>
              <Badge variant={detail.checkInStatus === "Not Checked In" ? "warning" : "success"} dot>
                {detail.checkInStatus}
              </Badge>
              <div className="flex flex-col items-center gap-gutter-md p-gutter-lg rounded-md bg-surface-subtle border border-dashed border-border">
                <QrCode className="w-24 h-24 text-muted-text" aria-hidden />
                <span className="font-label text-label-sm text-muted-text">Preview</span>
              </div>
              {detail.gateCode ? (
                <>
                  <dl className="space-y-2 font-body text-body-sm">
                    <Dl label="Gate Code" value={detail.gateCode} mono highlight />
                    <Dl label="Valid" value={detail.qrValidDate} />
                  </dl>
                  <p className="font-body text-body-sm text-muted-text">
                    Live QR credential activates 30 minutes before slot start. Customer presents gate code{" "}
                    <span className="font-label text-on-surface tabular-nums">{detail.gateCode}</span> at{" "}
                    {booking.listing} reception.
                  </p>
                </>
              ) : null}
              <button type="button" className="font-label text-label-md text-primary hover:underline">
                View Check-in History
              </button>
              <p className="font-body text-body-sm text-muted-text">{detail.checkInHistoryNote}</p>
            </section>

            <section aria-label="Internal notes" className="bg-surface border border-border rounded-lg p-gutter-xl space-y-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-on-surface">Internal Notes</h2>
                <Badge variant="neutral">Admin Only</Badge>
              </div>
              <textarea
                rows={3}
                placeholder="Add an internal operations note (not visible to customer or partner)..."
                className="w-full rounded-sm border border-border bg-surface px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <Button variant="secondary" className="text-label-md">
                Add Note
              </Button>
            </section>
          </aside>
        </div>
      </section>

      {actionError ? (
        <p className="font-body text-body-sm text-danger-accent" role="alert">
          {actionError}
        </p>
      ) : null}

      {cancelOpen ? (
        <Modal
          title="Cancel This Booking?"
          onClose={() => {
            if (actionLoading) return;
            setCancelOpen(false);
            setCancelReason("");
          }}
          confirmLabel={actionLoading ? "Cancelling…" : "Confirm Cancellation"}
          confirmDanger
          confirmDisabled={actionLoading || !cancelReason.trim()}
          onConfirm={() => void handleCancelBooking()}
        >
          <p className="font-body text-body-sm text-muted-text">
            This will cancel booking #{booking.id}. Paid online bookings are marked refunded
            automatically; pay-at-venue bookings are cancelled without a gateway refund.
          </p>
          <label className="block mt-gutter-md">
            <span className="font-label text-label-md text-muted-text">Cancellation reason</span>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              rows={3}
              className="mt-gutter-xs w-full rounded-sm border border-border bg-background px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              placeholder="e.g. Customer requested cancellation, venue unavailable…"
            />
          </label>
        </Modal>
      ) : null}
    </div>
  );
}

function InfoSection({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="bg-surface border border-border rounded-lg p-gutter-xl space-y-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-border pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
          {subtitle ? (
            <p className="font-label text-label-sm text-muted-text tabular-nums mt-0.5">{subtitle}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function SummaryStat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <p className="font-label text-label-sm text-muted-text">{label}</p>
      <p
        className={`font-label text-label-lg mt-0.5 tabular-nums ${
          highlight ? "text-primary font-headline text-headline-sm" : "text-on-surface"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function Dl({
  label,
  value,
  mono,
  highlight,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  return (
    <div>
      <dt className="text-muted-text">{label}</dt>
      <dd
        className={`text-on-surface mt-0.5 ${mono ? "tabular-nums font-label" : ""} ${
          highlight ? "text-primary font-label text-label-md" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
  valueClass,
}: {
  label: string;
  value: string;
  mono?: boolean;
  valueClass?: string;
}) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-text">{label}</span>
      <span className={`text-on-surface tabular-nums ${mono ? "font-label text-label-sm" : ""} ${valueClass ?? ""}`}>
        {value}
      </span>
    </div>
  );
}

function Modal({
  title,
  children,
  onClose,
  onConfirm,
  confirmLabel,
  confirmDanger,
  confirmDisabled,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  onConfirm?: () => void;
  confirmLabel: string;
  confirmDanger?: boolean;
  confirmDisabled?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-on-background/40">
      <div
        role="dialog"
        aria-modal
        aria-labelledby="booking-modal-title"
        className="w-full max-w-md bg-surface border border-border rounded-lg p-gutter-xl space-y-gutter-lg shadow-lg"
      >
        <h2 id="booking-modal-title" className="font-headline text-headline-md text-on-surface">
          {title}
        </h2>
        {children}
        <div className="flex flex-wrap justify-end gap-gutter-sm">
          <Button type="button" variant="secondary" className="text-label-md" onClick={onClose}>
            Close
          </Button>
          <Button
            type="button"
            variant={confirmDanger ? "secondary" : "primary"}
            className={confirmDanger ? "text-danger-accent border-danger-accent/40 text-label-md" : "text-label-md"}
            disabled={confirmDisabled}
            onClick={onConfirm ?? onClose}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
