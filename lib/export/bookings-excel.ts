import * as XLSX from "xlsx";
import { formatBookingAmount, type Booking } from "@/lib/bookings-data";

function bookingRow(b: Booking) {
  return {
    "Booking ID": b.id,
    Customer: b.customer,
    Email: b.email,
    Phone: b.phone,
    "Customer ID": b.customerId,
    Listing: b.listing,
    "Listing ID": b.listingId,
    "Listing Type": b.listingType,
    Partner: b.partner,
    "Partner ID": b.partnerId,
    City: b.city,
    Date: b.date,
    "Time Slot": b.timeSlot,
    Facility: b.facility ?? "",
    Amount: formatBookingAmount(b.amount),
    "Amount (INR)": b.amount,
    "Payment Status": b.paymentStatus,
    "Booking Status": b.bookingStatus,
    "Payment Method": b.paymentMethod,
    "Booked At": b.createdAt,
  };
}

/** Triggers a browser download of booking rows as an .xlsx workbook. */
export function downloadBookingsExcel(bookings: Booking[], fileBaseName = "bookings-export") {
  if (bookings.length === 0) return false;

  const sheet = XLSX.utils.json_to_sheet(bookings.map(bookingRow));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Bookings");

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${fileBaseName}-${stamp}.xlsx`);
  return true;
}