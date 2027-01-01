import * as XLSX from "xlsx";
import type { Listing } from "@/lib/listings-data";
import { displayListingId } from "@/lib/listings/map-from-api";

function listingRow(l: Listing) {
  return {
    "Listing ID": displayListingId(l.id),
    "Internal ID": l.id,
    Title: l.title,
    Partner: l.partnerName,
    Type: l.type,
    Category: l.category,
    City: l.city,
    Price: l.price,
    "Created Date": l.createdDate,
    Status: l.status,
    Featured: l.featured ? "Yes" : "No",
    "Cover Image URL": l.thumbnail,
  };
}

/** Triggers a browser download of listing rows as an .xlsx workbook. */
export function downloadListingsExcel(listings: Listing[], fileBaseName = "listings-export") {
  if (listings.length === 0) return false;

  const sheet = XLSX.utils.json_to_sheet(listings.map(listingRow));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Listings");

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${fileBaseName}-${stamp}.xlsx`);
  return true;
}