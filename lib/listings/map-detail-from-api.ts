import type { BackendAdminListingItem, BackendListing, BackendPartner } from "@/lib/sportivad/api-types";
import type { ListingDetail, CourtRow, AddOnRow, AmenityRow, HistoryEvent } from "@/lib/listing-detail-data";
import { THUMB_BADMINTON, THUMB_TREK } from "@/lib/listings-data";
import { mapBackendListing } from "@/lib/listings/map-from-api";

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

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

function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateFmt.format(d);
}

function formatDateLong(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateLongFmt.format(d);
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateTimeFmt.format(d);
}

function formatPaise(paise?: number | null): string {
  if (paise == null || paise <= 0) return "—";
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

function formatAddress(row: BackendListing): string {
  const parts = [
    row.addressLine1?.trim(),
    row.addressLine2?.trim(),
    row.city?.trim(),
    row.state?.trim(),
    row.pincode?.trim(),
  ].filter(Boolean);
  if (parts.length > 0) return parts.join(", ");
  return row.locationLabel?.trim() || "—";
}

function visibilityLabel(status: BackendListing["status"]): string {
  switch (status) {
    case "published":
      return "Public";
    case "under_review":
      return "Pending Approval";
    case "hidden":
      return "Hidden from browse";
    case "draft":
      return "Draft";
    case "rejected":
      return "Rejected";
    case "archived":
      return "Archived";
    default:
      return "—";
  }
}

function sportsLabel(row: BackendListing): string {
  if (row.sports?.length) return row.sports.join(", ");
  return "—";
}

function capacityLabel(row: BackendListing): string {
  if (row.maxGuests != null && row.maxGuests > 0) {
    return `${row.maxGuests} guests`;
  }
  if (row.maxParticipants != null && row.maxParticipants > 0) {
    return `${row.maxParticipants} participants`;
  }
  if (row.courtCount != null && row.courtCount > 0) {
    return `${row.courtCount} courts`;
  }
  return "—";
}

function operatingHours(row: BackendListing): string {
  const open = row.openingTime?.trim();
  const close = row.closingTime?.trim();
  if (open && close) return `${open} – ${close}`;
  return "—";
}

function bookingType(row: BackendListing): string {
  switch (row.priceUnit) {
    case "hour":
      return "Hourly slot booking";
    case "person":
      return "Per participant";
    case "team":
      return "Per team";
    case "day":
      return "Per day";
    case "session":
      return "Per session";
    default:
      return row.priceLabel?.trim() || "—";
  }
}

function courtsFromFacilities(row: BackendListing): CourtRow[] {
  return (row.facilities ?? []).map((f) => ({
    name: f.name,
    sport: f.sport,
    courtType: f.surface?.trim() || row.venueType?.trim() || "—",
    price: formatPaise(f.priceFrom),
    availability:
      f.slotDurationMinutes != null ? `${f.slotDurationMinutes} min slots` : "Standard slots",
    status: f.isActive === false ? "Inactive" : "Active",
  }));
}

function addonsFromBackend(row: BackendListing): AddOnRow[] {
  return (row.addons ?? []).map((a) => ({
    item: a.title,
    unit: "Per add-on",
    price: formatPaise(a.priceFrom),
  }));
}

function amenitiesFromBackend(row: BackendListing): AmenityRow[] {
  return (row.amenities ?? []).map((title) => ({
    title,
    status: "Available",
    description: "Listed amenity for this venue.",
  }));
}

function mediaUrlsFromBackend(row: BackendListing): string[] {
  const urls: string[] = [];
  const cover = row.coverImageUrl?.trim();
  if (cover) urls.push(cover);
  for (const url of row.galleryImageUrls ?? []) {
    const trimmed = url?.trim();
    if (trimmed && !urls.includes(trimmed)) urls.push(trimmed);
  }
  if (urls.length === 0) {
    urls.push(row.kind === "adventure" ? THUMB_TREK : THUMB_BADMINTON);
  }
  return urls;
}

function historyFromBackend(row: BackendListing): HistoryEvent[] {
  const events: HistoryEvent[] = [];
  if (row.submittedAt) {
    events.push({
      title: "Submitted for review",
      description: row.statusNote?.trim() || "Partner submitted listing for moderation",
      time: formatDateTime(row.submittedAt),
    });
  }
  if (row.publishedAt) {
    events.push({
      title: "Published",
      description: "Listing approved and live on Sportivad",
      time: formatDateTime(row.publishedAt),
    });
  }
  if (row.rejectionReason?.trim()) {
    events.push({
      title: "Rejected",
      description: row.rejectionReason.trim(),
      time: formatDateTime(row.updatedAt),
    });
  }
  events.push({
    title: `Status: ${row.status.replace(/_/g, " ")}`,
    description: `Last updated ${formatDateTime(row.updatedAt)}`,
    time: formatDateTime(row.updatedAt),
  });
  events.push({
    title: "Listing created",
    description: "Partner draft created on platform",
    time: formatDateTime(row.createdAt),
  });
  return events;
}

function listingSummaryItem(
  row: BackendListing,
  partner?: BackendPartner | null
): BackendAdminListingItem {
  return {
    id: row.id,
    kind: row.kind,
    status: row.status,
    title: row.title,
    locationLabel: row.locationLabel,
    city: row.city,
    shortDetail: row.shortDetail,
    sports: row.sports ?? [],
    coverImageUrl: row.coverImageUrl,
    priceLabel: row.priceLabel,
    priceFrom: row.priceFrom,
    priceUnit: row.priceUnit,
    priceDisplay: row.priceDisplay,
    currency: row.currency,
    ratingAvg: row.ratingAvg,
    ratingCount: row.ratingCount,
    kycRequired: row.kycRequired,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    publishedAt: row.publishedAt,
    partnerId: row.partnerId,
    partnerBrandName: partner?.brandDisplayName,
    partnerLegalName: partner?.legalBusinessName,
  };
}

function ratingLabel(row: BackendListing): string {
  if (row.ratingAvg != null && row.ratingCount > 0) {
    return `${row.ratingAvg.toFixed(1)} ★`;
  }
  return row.status === "published" ? "New on platform" : "Not rated yet";
}

function bookingDuration(row: BackendListing): string {
  if (row.slotDurationMinutes != null) {
    return `${row.slotDurationMinutes} minutes per slot`;
  }
  if (row.minBookingHours != null) {
    return `${row.minBookingHours} hour minimum`;
  }
  if (row.durationLabel?.trim()) return row.durationLabel.trim();
  return "—";
}

export function mapBackendListingDetail(
  row: BackendListing,
  partner?: BackendPartner | null
): ListingDetail {
  const listing = mapBackendListing(listingSummaryItem(row, partner));
  const description =
    row.description?.trim() ||
    row.shortDetail?.trim() ||
    `${listing.title} — ${listing.category} in ${listing.city}.`;

  return {
    listing,
    partnerId: row.partnerId,
    state: row.state?.trim() || "—",
    about: description,
    sportsSupported: sportsLabel(row),
    capacity: capacityLabel(row),
    operatingHours: operatingHours(row),
    bookingType: bookingType(row),
    createdDate: formatDate(row.createdAt),
    lastUpdated: formatDate(row.updatedAt),
    submittedDate: formatDateLong(row.submittedAt ?? row.createdAt),
    kycRequired: row.kycRequired,
    visibility: visibilityLabel(row.status),
    ratingLabel: ratingLabel(row),
    reviewCount: row.ratingCount,
    address: formatAddress(row),
    courtSurface: row.venueType?.trim() || row.facilities?.[0]?.surface?.trim() || "—",
    lighting: "—",
    footwearPolicy: row.rules?.trim() || "—",
    agePolicy: "—",
    courts: courtsFromFacilities(row),
    amenities: amenitiesFromBackend(row),
    basePrice: listing.price,
    serviceFee: "Platform fee per Sportivad policy",
    bookingDuration: bookingDuration(row),
    advanceBooking: "Per partner calendar settings",
    cancellationPolicy: row.rules?.trim() || "Standard Sportivad cancellation policy applies.",
    addOns: addonsFromBackend(row),
    mediaUrls: mediaUrlsFromBackend(row),
    moderatorName: "Admin queue",
    history: historyFromBackend(row),
    partnerContact: {
      name:
        partner?.ownerFullName?.trim() ||
        partner?.brandDisplayName?.trim() ||
        listing.partnerName,
      email: partner?.businessEmail?.trim() || "—",
      phone: partner?.contactPhone?.trim() || partner?.phoneNumber?.trim() || "—",
    },
  };
}