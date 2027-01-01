import * as XLSX from "xlsx";
import { formatCustomerSpend, type Customer } from "@/lib/customers-data";
import { displayCustomerId } from "@/lib/customers/map-from-api";

function customerRow(c: Customer) {
  return {
    "Customer ID": displayCustomerId(c.id),
    "Internal ID": c.id,
    Name: c.name,
    Email: c.email,
    Phone: c.phone,
    City: c.city,
    Status: c.status,
    Bookings: c.bookings,
    "Total Spent": formatCustomerSpend(c.spent),
    "Total Spent (INR)": c.spent,
    "Registered Date": c.regDate,
    "Registration Period": c.regPeriod,
    "Last Active": c.lastActive,
  };
}

/** Triggers a browser download of customer rows as an .xlsx workbook. */
export function downloadCustomersExcel(customers: Customer[], fileBaseName = "customers-export") {
  if (customers.length === 0) return false;

  const sheet = XLSX.utils.json_to_sheet(customers.map(customerRow));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Customers");

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${fileBaseName}-${stamp}.xlsx`);
  return true;
}