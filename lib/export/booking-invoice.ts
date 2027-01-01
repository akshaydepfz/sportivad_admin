import type { BookingDetail } from "@/lib/booking-detail-data";
import { formatBookingAmount } from "@/lib/bookings-data";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Downloads a printable HTML invoice the user can save or print to PDF. */
export function downloadBookingInvoice(detail: BookingDetail) {
  const { booking, payment } = detail;
  const addOnRows = detail.addOnLines
    .map(
      (line) =>
        `<tr><td>${escapeHtml(line.item)}</td><td>${line.quantity}</td><td>${formatBookingAmount(line.unitPrice)}</td><td>${formatBookingAmount(line.total)}</td></tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${escapeHtml(booking.id)}</title>
  <style>
    body { font-family: system-ui, sans-serif; color: #0f172a; max-width: 720px; margin: 32px auto; padding: 0 16px; }
    h1 { font-size: 1.5rem; margin-bottom: 4px; }
    .muted { color: #64748b; font-size: 0.875rem; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 0.875rem; }
    th, td { border-bottom: 1px solid #e2e8f0; padding: 8px 4px; text-align: left; }
    th:last-child, td:last-child { text-align: right; }
    .total { font-size: 1.125rem; font-weight: 700; margin-top: 16px; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>
  <h1>Sportivad Tax Invoice</h1>
  <p class="muted">Booking #${escapeHtml(booking.id)} · Issued ${escapeHtml(detail.transactionDate || detail.createdOn)}</p>
  <h2>Bill to</h2>
  <p><strong>${escapeHtml(booking.customer)}</strong><br/>${escapeHtml(booking.email)}<br/>${escapeHtml(booking.phone)}</p>
  <h2>Booking</h2>
  <p>${escapeHtml(detail.listingTitle)}<br/>${escapeHtml(booking.date)} · ${escapeHtml(booking.timeSlot)}<br/>${escapeHtml(booking.city)}</p>
  <table>
    <thead><tr><th>Description</th><th>Qty</th><th>Unit</th><th>Amount</th></tr></thead>
    <tbody>
      <tr><td>Base booking</td><td>1</td><td>—</td><td>${formatBookingAmount(payment.base)}</td></tr>
      ${addOnRows}
      <tr><td>Service fee</td><td>1</td><td>—</td><td>${formatBookingAmount(payment.serviceFee)}</td></tr>
      <tr><td>Tax</td><td>1</td><td>—</td><td>${formatBookingAmount(payment.tax)}</td></tr>
      <tr><td>Discount</td><td>1</td><td>—</td><td>−${formatBookingAmount(payment.discount)}</td></tr>
    </tbody>
  </table>
  <p class="total">Total: ${formatBookingAmount(payment.total)}</p>
  <p class="muted">Payment: ${escapeHtml(booking.paymentStatus)} via ${escapeHtml(booking.paymentMethod)} (${escapeHtml(detail.paymentProvider)})</p>
  ${detail.razorpayPaymentId ? `<p class="muted">Transaction ref: ${escapeHtml(detail.razorpayPaymentId)}</p>` : ""}
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `invoice-${booking.id.replace(/[^\w-]+/g, "_")}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}