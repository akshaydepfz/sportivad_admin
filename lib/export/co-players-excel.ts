import * as XLSX from "xlsx";
import { displayMatchId } from "@/lib/co-players/map-from-api";
import type { CoPlayerMatch, ReportedMatch } from "@/lib/co-players-data";

function matchRow(m: CoPlayerMatch) {
  return {
    "Match ID": displayMatchId(m.id),
    "Internal ID": m.id,
    Title: m.title,
    Creator: m.creator,
    Sport: m.sport,
    Venue: m.venue,
    City: m.city,
    Date: m.date,
    Time: m.time,
    Joined: m.joined,
    Capacity: m.capacity,
    "Spots Left": Math.max(0, m.capacity - m.joined),
    Status: m.status,
    Reports: m.reports,
  };
}

function reportedRow(r: ReportedMatch) {
  return {
    "Match ID": displayMatchId(r.id),
    "Internal ID": r.id,
    Title: r.title,
    Reporter: r.reporter,
    Reason: r.reason,
    Date: r.date,
    "Report Count": r.count,
    "Review Status": r.reviewStatus,
  };
}

/** Triggers a browser download of co-player match rows as an .xlsx workbook. */
export function downloadCoPlayersExcel(
  matches: CoPlayerMatch[],
  options?: { reportedQueue?: ReportedMatch[]; fileBaseName?: string }
) {
  if (matches.length === 0 && (!options?.reportedQueue || options.reportedQueue.length === 0)) {
    return false;
  }

  const workbook = XLSX.utils.book_new();

  if (matches.length > 0) {
    const sheet = XLSX.utils.json_to_sheet(matches.map(matchRow));
    XLSX.utils.book_append_sheet(workbook, sheet, "Matches");
  }

  const reported = options?.reportedQueue ?? [];
  if (reported.length > 0) {
    const sheet = XLSX.utils.json_to_sheet(reported.map(reportedRow));
    XLSX.utils.book_append_sheet(workbook, sheet, "Reported");
  }

  const base = options?.fileBaseName ?? "co-players-export";
  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${base}-${stamp}.xlsx`);
  return true;
}