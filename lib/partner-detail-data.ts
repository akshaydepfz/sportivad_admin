import { partners, type Partner } from "@/lib/partners-data";

export type PartnerDetailTab =
  | "overview"
  | "business"
  | "kyc"
  | "listings"
  | "bookings"
  | "payments"
  | "activity";

export type PartnerListing = {
  name: string;
  type: string;
  location: string;
  status: "Published" | "Under Review" | "Draft";
};

export type PartnerBooking = {
  id: string;
  customer: string;
  slot: string;
  amount: string;
  status: "Confirmed" | "Completed" | "Cancelled";
};

export type VerificationStep = {
  title: string;
  timestamp: string;
  status: "Verified" | "Accepted" | "Pending";
};

export type PartnerDetail = {
  partner: Partner;
  accountStatus: "Active" | "Suspended" | "Pending";
  partnerSince: string;
  appliedLabel: string;
  website?: string;
  postalCode?: string;
  totalListings: number;
  totalBookings: number;
  totalRevenue: string;
  listingsSubtitle: string;
  publishedListings: number;
  liveRate: string;
  bookingsDelta: string;
  avgBooking: string;
  kycVerifiedCount: number;
  kycTotalCount: number;
  verificationSteps: VerificationStep[];
  listings: PartnerListing[];
  bookings: PartnerBooking[];
  payments: {
    gross: string;
    platformFee: string;
    partnerEarnings: string;
    pendingPayout: string;
    lastPayout: string;
  };
  activity: { title: string; description: string; time: string }[];
  notes: string;
};

const smashArenaDetail: PartnerDetail = {
  partner: {
    id: "PT-001284",
    initials: "SA",
    name: "Smash Arena",
    legalName: "Smash Arena Sports Private Limited",
    category: "Sports Venue",
    city: "Kozhikode",
    state: "Kerala",
    contactName: "Rahul Menon",
    email: "contact@smasharena.in",
    phone: "+91 98765 43210",
    appliedDate: "23 December 2026",
    status: "Approved",
    gstin: "32ABCDE1234F1Z5",
    address: "Kozhikode, Kerala, India",
  },
  accountStatus: "Active",
  partnerSince: "December 2026",
  appliedLabel: "Applied 23 December 2026",
  website: "www.smasharena.in",
  postalCode: "673001",
  totalListings: 8,
  totalBookings: 342,
  totalRevenue: "₹4,85,600",
  listingsSubtitle: "6 venues, 2 events",
  publishedListings: 6,
  liveRate: "75% live rate",
  bookingsDelta: "+18.4% vs last month",
  avgBooking: "₹1,420 avg booking",
  kycVerifiedCount: 4,
  kycTotalCount: 4,
  verificationSteps: [
    { title: "Business Profile", timestamp: "23 Dec 2026, 10:14 AM", status: "Verified" },
    { title: "PAN Document", timestamp: "23 Dec 2026, 10:18 AM", status: "Verified" },
    { title: "Identity Proof", timestamp: "23 Dec 2026, 10:22 AM", status: "Verified" },
    { title: "Business Registration", timestamp: "23 Dec 2026, 10:29 AM", status: "Verified" },
    { title: "Partner Agreement", timestamp: "23 Dec 2026, 10:35 AM", status: "Accepted" },
  ],
  listings: [
    {
      name: "Smash Arena – Badminton Courts",
      type: "Venue",
      location: "Kozhikode",
      status: "Published",
    },
    {
      name: "Weekend Cricket Tournament",
      type: "Event",
      location: "Kozhikode",
      status: "Published",
    },
    {
      name: "Indoor Football Arena",
      type: "Venue",
      location: "Kozhikode",
      status: "Under Review",
    },
    {
      name: "Junior Shuttle Coaching Camp",
      type: "Event",
      location: "Kozhikode",
      status: "Published",
    },
  ],
  bookings: [
    {
      id: "BK-98421",
      customer: "Siddharth Menon",
      slot: "23 Dec, 6:00 PM",
      amount: "₹1,200",
      status: "Confirmed",
    },
    {
      id: "BK-98418",
      customer: "Meera Krishnan",
      slot: "23 Dec, 5:00 PM",
      amount: "₹1,800",
      status: "Completed",
    },
    {
      id: "BK-98410",
      customer: "Rohan Varghese",
      slot: "22 Dec, 8:00 PM",
      amount: "₹2,400",
      status: "Completed",
    },
    {
      id: "BK-98402",
      customer: "Neha Suresh",
      slot: "22 Dec, 4:00 PM",
      amount: "₹900",
      status: "Cancelled",
    },
  ],
  payments: {
    gross: "₹4,85,600",
    platformFee: "₹48,560",
    partnerEarnings: "₹4,37,040",
    pendingPayout: "₹38,400",
    lastPayout: "₹3,98,640",
  },
  activity: [
    {
      title: "New Listing Submitted: Indoor Football Arena",
      description: "Awaiting turf photos and operating hours confirmation.",
      time: "2 hours ago",
    },
    {
      title: "Settlement processed",
      description: "₹92,150 transferred via IMPS to HDFC •••• 4821.",
      time: "Yesterday",
    },
    {
      title: "Booking milestone",
      description: "Partner crossed 300 lifetime bookings on Sportivad.",
      time: "3 days ago",
    },
  ],
  notes:
    "Priority partner for Kozhikode Q1 badminton championship. Fast-track Indoor Football Arena review once turf photos arrive.",
};

function buildDetailFromPartner(partner: Partner): PartnerDetail {
  const approved = partner.status === "Approved";
  return {
    partner,
    accountStatus:
      partner.status === "Suspended"
        ? "Suspended"
        : approved
          ? "Active"
          : "Pending",
    partnerSince: approved ? "December 2026" : "—",
    appliedLabel: `Applied ${partner.appliedDate}`,
    website: approved ? `www.${partner.name.toLowerCase().replace(/\s+/g, "")}.in` : undefined,
    postalCode: approved ? "673001" : undefined,
    totalListings: approved ? 8 : 0,
    totalBookings: approved ? 120 : 0,
    totalRevenue: approved ? "₹1,24,000" : "₹0",
    listingsSubtitle: approved ? "4 venues, 1 event" : "No listings yet",
    publishedListings: approved ? 5 : 0,
    liveRate: approved ? "62% live rate" : "—",
    bookingsDelta: approved ? "+6.2% vs last month" : "—",
    avgBooking: approved ? "₹980 avg booking" : "—",
    kycVerifiedCount: partner.kyc?.filter((d) => d.status === "Verified").length ?? 0,
    kycTotalCount: partner.kyc?.length ?? 0,
    verificationSteps:
      partner.kyc?.map((d) => ({
        title: d.title.replace(/ \(.*\)/, ""),
        timestamp: d.subtitle.replace("Uploaded ", ""),
        status: d.status === "Verified" ? "Verified" : "Pending",
      })) ?? [],
    listings: [],
    bookings: [],
    payments: {
      gross: "₹0",
      platformFee: "₹0",
      partnerEarnings: "₹0",
      pendingPayout: "₹0",
      lastPayout: "₹0",
    },
    activity: [
      {
        title: `Application ${partner.status.toLowerCase()}`,
        description: `${partner.legalName} · ${partner.category}`,
        time: partner.appliedDate,
      },
    ],
    notes: "",
  };
}

export function getPartnerDetail(partnerId: string): PartnerDetail | null {
  if (partnerId === "PT-001284") return smashArenaDetail;
  const partner = partners.find((p) => p.id === partnerId);
  if (!partner) return null;
  return buildDetailFromPartner(partner);
}

export function getAllPartnerIds(): string[] {
  return partners.map((p) => p.id);
}