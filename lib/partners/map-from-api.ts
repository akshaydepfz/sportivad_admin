import type { BackendPartner, BackendPartnerListCounts } from "@/lib/sportivad/api-types";
import type { Partner, PartnerStatus, PartnerTab } from "@/lib/partners-data";
import type { PartnerDetail } from "@/lib/partner-detail-data";

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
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

function formatDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateTimeFmt.format(d);
}

export function displayPartnerId(id: string): string {
  const clean = id.replace(/-/g, "").toUpperCase();
  if (clean.length >= 6) {
    return `PT-${clean.slice(0, 6)}`;
  }
  return id;
}

export function mapBackendStatus(status: BackendPartner["status"]): PartnerStatus {
  switch (status) {
    case "approved":
      return "Approved";
    case "rejected":
      return "Rejected";
    case "suspended":
      return "Suspended";
    case "under_review":
    case "submitted":
    case "kyc_completed":
    case "profile_completed":
      return "Under Review";
    case "draft":
    default:
      return "Under Review";
  }
}

export function partnerTabToApiStatus(tab: PartnerTab): string | undefined {
  switch (tab) {
    case "All":
      return undefined;
    case "Under Review":
      return "pending_review";
    case "Approved":
      return "approved";
    case "Rejected":
      return "rejected";
    case "Suspended":
      return "suspended";
    default:
      return undefined;
  }
}

export function mapBackendPartner(row: BackendPartner): Partner {
  const name =
    row.brandDisplayName?.trim() ||
    row.legalBusinessName?.trim() ||
    row.ownerFullName?.trim() ||
    "Unnamed partner";
  const legalName = row.legalBusinessName?.trim() || name;
  const contactName = row.ownerFullName?.trim() || "—";
  const email = row.businessEmail?.trim() || "—";
  const phone = row.contactPhone?.trim() || row.phoneNumber || "—";
  const city = row.businessCity?.trim() || "—";

  const kyc = buildKycDocs(row);

  return {
    id: row.id,
    initials: initialsFromName(name),
    name,
    legalName,
    category: "Sports Partner",
    city,
    state: "—",
    contactName,
    email,
    phone,
    appliedDate: formatDate(row.submittedAt ?? row.createdAt),
    status: mapBackendStatus(row.status),
    gstin: row.gstin ?? undefined,
    kyc: kyc.length > 0 ? kyc : undefined,
  };
}

function buildKycDocs(row: BackendPartner): NonNullable<Partner["kyc"]> {
  const uploaded = formatDate(row.updatedAt);
  const docs: NonNullable<Partner["kyc"]> = [];

  if (row.panNumber || row.panDocumentUrl) {
    docs.push({
      id: "pan",
      type: "PDF",
      title: "PAN Document",
      subtitle: `Uploaded ${uploaded}${row.panNumber ? ` · ${row.panNumber}` : ""}`,
      status: row.panDocumentUrl ? "Pending" : "Pending",
    });
  }
  if (row.identityProofUrl) {
    docs.push({
      id: "aadhaar",
      type: "IMG",
      title: "Identity Proof (Aadhaar)",
      subtitle: `Uploaded ${uploaded}`,
      status: "Pending",
    });
  }
  if (row.businessRegistrationProofUrl) {
    docs.push({
      id: "registration",
      type: "PDF",
      title: "Business Registration",
      subtitle: `Uploaded ${uploaded}`,
      status: "Pending",
    });
  }
  return docs;
}

export function mapTabCounts(counts: BackendPartnerListCounts): Record<PartnerTab, number> {
  return {
    All: counts.all,
    "Under Review": counts.pendingReview,
    Approved: counts.approved,
    Rejected: counts.rejected,
    Suspended: counts.suspended,
  };
}

export function mapPartnerStats(counts: BackendPartnerListCounts) {
  return {
    total: { value: String(counts.all), delta: "All registrations" },
    pending: { value: String(counts.pendingReview), label: "Require verification" },
    approved: { value: String(counts.approved), delta: "Live on platform" },
    rejected: { value: String(counts.rejected), label: "Declined applications" },
  };
}

export function mapPartnerDetail(row: BackendPartner): PartnerDetail {
  const partner = mapBackendPartner(row);
  const approved = row.status === "approved";
  const suspended = row.status === "suspended";

  return {
    partner,
    accountStatus: suspended
      ? "Suspended"
      : approved
        ? "Active"
        : row.status === "rejected"
          ? "Pending"
          : "Pending",
    partnerSince: approved ? formatDate(row.reviewedAt ?? row.createdAt) : "—",
    appliedLabel: `Applied ${formatDate(row.submittedAt ?? row.createdAt)}`,
    totalListings: 0,
    totalBookings: 0,
    totalRevenue: "₹0",
    listingsSubtitle: "Listings API coming soon",
    publishedListings: 0,
    liveRate: "—",
    bookingsDelta: "—",
    avgBooking: "—",
    kycVerifiedCount: partner.kyc?.filter((d) => d.status === "Verified").length ?? 0,
    kycTotalCount: partner.kyc?.length ?? 0,
    verificationSteps: [
      {
        title: "Business Profile",
        timestamp: formatDateTime(row.createdAt),
        status: row.legalBusinessName ? "Verified" : "Pending",
      },
      ...(
        partner.kyc?.map((d) => ({
          title: d.title,
          timestamp: d.subtitle.replace(/^Uploaded /, ""),
          status: d.status === "Verified" ? ("Verified" as const) : ("Pending" as const),
        })) ?? []
      ),
    ],
    listings: [],
    bookings: [],
    payments: {
      gross: "₹0",
      platformFee: "₹0",
      partnerEarnings: "₹0",
      pendingPayout: "₹0",
      lastPayout: "—",
    },
    activity: [
      {
        title: `Status: ${mapBackendStatus(row.status)}`,
        description: row.status === "suspended"
          ? row.suspensionReason
            ? `Suspended — ${row.suspensionReason}`
            : "Partner account suspended by admin"
          : row.rejectionReason
            ? `Rejected — ${row.rejectionReason}`
            : partner.legalName,
        time: formatDateTime(row.updatedAt),
      },
    ],
    notes: "",
  };
}