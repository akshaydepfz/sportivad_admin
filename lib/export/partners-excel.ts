import * as XLSX from "xlsx";
import type { Partner } from "@/lib/partners-data";
import { displayPartnerId } from "@/lib/partners/map-from-api";

function partnerRow(p: Partner) {
  return {
    "Partner ID": displayPartnerId(p.id),
    "Internal ID": p.id,
    "Business Name": p.name,
    "Legal Name": p.legalName,
    Category: p.category,
    City: p.city,
    State: p.state,
    "Contact Name": p.contactName,
    Email: p.email,
    Phone: p.phone,
    "Applied Date": p.appliedDate,
    Status: p.status,
    GSTIN: p.gstin ?? "",
    Address: p.address ?? "",
    "KYC Documents": p.kyc?.map((d) => `${d.title} (${d.status})`).join("; ") ?? "",
  };
}

/** Triggers a browser download of partner rows as an .xlsx workbook. */
export function downloadPartnersExcel(partners: Partner[], fileBaseName = "partners-export") {
  if (partners.length === 0) return false;

  const sheet = XLSX.utils.json_to_sheet(partners.map(partnerRow));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Partners");

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${fileBaseName}-${stamp}.xlsx`);
  return true;
}