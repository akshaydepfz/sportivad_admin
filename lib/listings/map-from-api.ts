import type {
  BackendAdminListingItem,
  BackendListingListCounts,
  BackendListingKind,
  BackendListingStatus,
} from "@/lib/sportivad/api-types";
import {
  THUMB_BADMINTON,
  THUMB_TREK,
  type Listing,
  type ListingStatus,
  type ListingTab,
  type ListingType,
  type ListingTypeTab,
  listingStats,
} from "@/lib/listings-data";

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "—";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateFmt.format(d);
}

export function displayListingId(id: string): string {
  const clean = id.replace(/-/g, "").toUpperCase();
  if (clean.length >= 6) {
    return `LS-${clean.slice(0, 6)}`;
  }
  return id;
}

function mapStatus(status: BackendListingStatus): ListingStatus {
  switch (status) {
    case "published":
      return "Published";
    case "draft":
      return "Draft";
    case "rejected":
      return "Rejected";
    case "hidden":
      return "Hidden";
    case "archived":
      return "Archived";
    case "under_review":
    default:
      return "Under Review";
  }
}

function mapKind(kind: BackendListingKind): ListingType {
  switch (kind) {
    case "event":
      return "Event";
    case "adventure":
      return "Adventure";
    case "venue":
    default:
      return "Venue";
  }
}

function categoryFromListing(row: BackendAdminListingItem): string {
  const sport = row.sports?.[0]?.trim();
  if (sport) return sport;
  switch (row.kind) {
    case "event":
      return "Tournaments & Marathons";
    case "adventure":
      return "Outdoor Adventures";
    default:
      return "Sports Venue";
  }
}

function priceFromRow(row: BackendAdminListingItem): string {
  if (row.priceDisplay?.trim()) return row.priceDisplay.trim();
  if (row.priceLabel?.trim()) return row.priceLabel.trim();
  return "—";
}

function thumbnailFromRow(row: BackendAdminListingItem): string {
  const url = row.coverImageUrl?.trim();
  if (url) return url;
  return row.kind === "adventure" ? THUMB_TREK : THUMB_BADMINTON;
}

export function mapBackendListing(row: BackendAdminListingItem): Listing {
  const partnerName =
    row.partnerBrandName?.trim() ||
    row.partnerLegalName?.trim() ||
    "Partner";
  return {
    id: row.id,
    title: row.title,
    partnerInitials: initialsFromName(partnerName),
    partnerName,
    type: mapKind(row.kind),
    category: categoryFromListing(row),
    city: row.city?.trim() || row.locationLabel || "—",
    price: priceFromRow(row),
    createdDate: formatDate(row.createdAt),
    status: mapStatus(row.status),
    featured: Boolean(row.publishedAt && row.ratingCount > 0),
    thumbnail: thumbnailFromRow(row),
  };
}

export function listingTabToApiStatus(tab: ListingTab): string | undefined {
  switch (tab) {
    case "All":
      return undefined;
    case "Under Review":
      return "under_review";
    case "Published":
      return "published";
    case "Draft":
      return "draft";
    case "Rejected":
      return "rejected";
    case "Hidden":
      return "hidden";
    case "Archived":
      return "archived";
    default:
      return undefined;
  }
}

export function listingTypeTabToApiKind(tab: ListingTypeTab): string | undefined {
  switch (tab) {
    case "Venue":
      return "venue";
    case "Event":
      return "event";
    case "Adventure":
      return "adventure";
    default:
      return undefined;
  }
}

export function mapListingTabCounts(counts: BackendListingListCounts): Record<ListingTab, number> {
  return {
    All: counts.all,
    "Under Review": counts.underReview,
    Published: counts.published,
    Draft: counts.drafts,
    Rejected: counts.rejected,
    Hidden: counts.hidden,
    Archived: counts.archived,
  };
}

export function mapListingTypeCounts(
  counts: BackendListingListCounts
): Record<ListingTypeTab, number> {
  const byKind = counts.byKind ?? {};
  return {
    All: counts.all,
    Venue: byKind.venue ?? 0,
    Event: byKind.event ?? 0,
    Adventure: byKind.adventure ?? 0,
  };
}

export function mapListingStats(counts: BackendListingListCounts): typeof listingStats {
  return {
    total: {
      value: counts.all.toLocaleString("en-IN"),
      footnote: "Live from Sportivad API",
    },
    published: {
      value: counts.published.toLocaleString("en-IN"),
      footnote:
        counts.all > 0
          ? `${((counts.published / counts.all) * 100).toFixed(1)}% live on platform`
          : "0% live on platform",
    },
    underReview: {
      value: counts.underReview.toLocaleString("en-IN"),
      footnote: "Requires moderation",
    },
    draft: {
      value: counts.drafts.toLocaleString("en-IN"),
      footnote: "Incomplete setup",
    },
    rejected: {
      value: counts.rejected.toLocaleString("en-IN"),
      footnote: "Policy or KYC issues",
    },
  };
}
