import {
  listings,
  THUMB_BADMINTON,
  THUMB_TREK,
  type Listing,
} from "@/lib/listings-data";

export type ListingDetailTab =
  | "overview"
  | "details"
  | "facilities"
  | "pricing"
  | "media"
  | "location"
  | "partner"
  | "history";

export type CourtRow = {
  name: string;
  sport: string;
  courtType: string;
  price: string;
  availability: string;
  status: "Active" | "Inactive";
};

export type AmenityRow = {
  title: string;
  status: string;
  description: string;
};

export type AddOnRow = {
  item: string;
  unit: string;
  price: string;
};

export type HistoryEvent = {
  title: string;
  description: string;
  time: string;
};

export type ListingDetail = {
  listing: Listing;
  partnerId: string;
  state: string;
  about: string;
  sportsSupported: string;
  capacity: string;
  operatingHours: string;
  bookingType: string;
  createdDate: string;
  lastUpdated: string;
  submittedDate: string;
  kycRequired: boolean;
  visibility: string;
  ratingLabel: string;
  reviewCount: number;
  address: string;
  courtSurface: string;
  lighting: string;
  footwearPolicy: string;
  agePolicy: string;
  courts: CourtRow[];
  amenities: AmenityRow[];
  basePrice: string;
  serviceFee: string;
  bookingDuration: string;
  advanceBooking: string;
  cancellationPolicy: string;
  addOns: AddOnRow[];
  mediaUrls: string[];
  moderatorName: string;
  history: HistoryEvent[];
  partnerContact: {
    name: string;
    email: string;
    phone: string;
  };
};

const smashArenaCourtsDetail: ListingDetail = {
  listing: listings[0],
  partnerId: "PT-001284",
  state: "Kerala",
  about:
    "Smash Arena is a premium indoor badminton facility in Kozhikode, offering professional courts, modern lighting, comfortable changing rooms, and a quality sports experience for players of all levels.",
  sportsSupported: "Badminton",
  capacity: "24 players",
  operatingHours: "6:00 AM – 11:00 PM",
  bookingType: "Hourly Slot Booking",
  createdDate: "21 Dec 2026",
  lastUpdated: "23 Dec 2026",
  submittedDate: "23 December 2026",
  kycRequired: true,
  visibility: "Pending Approval",
  ratingLabel: "New Listing",
  reviewCount: 0,
  address: "Plot 14, Mavoor Road, Near Cyberpark, Kozhikode, Kerala 673016",
  courtSurface: "BWF-Approved 4.5mm Synthetic PVC Mat over Wooden Sub-floor",
  lighting: "500 Lux Anti-Glare Overhead LED Array",
  footwearPolicy: "Non-marking indoor badminton shoes mandatory",
  agePolicy: "Open to all ages; external coaching permitted on Court 4",
  courts: [
    {
      name: "Court 1",
      sport: "Badminton",
      courtType: "Indoor",
      price: "₹500/hour",
      availability: "Available",
      status: "Active",
    },
    {
      name: "Court 2",
      sport: "Badminton",
      courtType: "Indoor",
      price: "₹500/hour",
      availability: "Available",
      status: "Active",
    },
    {
      name: "Court 3",
      sport: "Badminton",
      courtType: "Indoor",
      price: "₹450/hour",
      availability: "Available",
      status: "Active",
    },
    {
      name: "Court 4",
      sport: "Badminton",
      courtType: "Indoor",
      price: "₹500/hour",
      availability: "Available",
      status: "Active",
    },
  ],
  amenities: [
    {
      title: "Badminton Courts",
      status: "4 Courts",
      description: "Synthetic indoor competition courts",
    },
    {
      title: "Changing Rooms",
      status: "Available",
      description: "Separate men's & women's lockers",
    },
    {
      title: "Parking",
      status: "Available",
      description: "Free 20-car & 40-bike lot",
    },
    {
      title: "Drinking Water",
      status: "Available",
      description: "Chilled RO water dispenser",
    },
    {
      title: "Washrooms",
      status: "Available",
      description: "Maintained hourly",
    },
    {
      title: "Waiting Area",
      status: "Available",
      description: "Air-conditioned spectator lounge",
    },
  ],
  basePrice: "₹500/hour",
  serviceFee: "10% Platform Fee",
  bookingDuration: "60 minutes minimum",
  advanceBooking: "Up to 30 days ahead",
  cancellationPolicy:
    "100% refund up to 12 hours before slot start time; 50% refund within 4–12 hours.",
  addOns: [
    { item: "Racket Rental", unit: "Per session", price: "₹50" },
    { item: "Shuttle Pack", unit: "Per tube (6 pcs)", price: "₹100" },
    { item: "Sports Shoes Rental", unit: "Per session", price: "₹80" },
  ],
  mediaUrls: [THUMB_BADMINTON, THUMB_BADMINTON, THUMB_TREK, THUMB_BADMINTON, THUMB_TREK],
  moderatorName: "Sportivad Admin",
  history: [
    {
      title: "Submitted for review",
      description: "Listing queued in moderation with full venue package",
      time: "23 Dec 2026, 10:42 AM",
    },
    {
      title: "Assigned moderator",
      description: "Sportivad Admin assigned to review pricing and media",
      time: "23 Dec 2026, 11:05 AM",
    },
    {
      title: "Listing created",
      description: "Partner draft converted to review-ready listing",
      time: "21 Dec 2026, 4:18 PM",
    },
  ],
  partnerContact: {
    name: "Rahul Menon",
    email: "rahul@smasharena.in",
    phone: "+91 98470 11223",
  },
};

function buildDetailFromListing(listing: Listing): ListingDetail {
  const thumb =
    listing.type === "Adventure" ? THUMB_TREK : THUMB_BADMINTON;
  return {
    listing,
    partnerId: "PT-001282",
    state: listing.city === "Bangalore" ? "Karnataka" : "Kerala",
    about: `${listing.title} on Sportivad — ${listing.category} in ${listing.city}.`,
    sportsSupported: listing.category.split(" ")[0] ?? listing.type,
    capacity: "—",
    operatingHours: "—",
    bookingType: listing.price.includes("/hr") ? "Hourly Slot Booking" : "Per participant",
    createdDate: listing.createdDate,
    lastUpdated: listing.createdDate,
    submittedDate: listing.createdDate,
    kycRequired: listing.status !== "Draft",
    visibility:
      listing.status === "Published"
        ? "Public"
        : listing.status === "Under Review"
          ? "Pending Approval"
          : "Hidden",
    ratingLabel: listing.status === "Published" ? "Rated" : "New Listing",
    reviewCount: listing.status === "Published" ? 12 : 0,
    address: `${listing.city}, Kerala`,
    courtSurface: "—",
    lighting: "—",
    footwearPolicy: "—",
    agePolicy: "—",
    courts: [],
    amenities: [],
    basePrice: listing.price.replace("/p", "/participant").replace("/hr", "/hour"),
    serviceFee: "10% Platform Fee",
    bookingDuration: "60 minutes minimum",
    advanceBooking: "Up to 14 days ahead",
    cancellationPolicy: "Standard Sportivad cancellation policy applies.",
    addOns: [],
    mediaUrls: [thumb],
    moderatorName: "Sportivad Admin",
    history: [
      {
        title: `Status: ${listing.status}`,
        description: `${listing.partnerName} · ${listing.id}`,
        time: listing.createdDate,
      },
    ],
    partnerContact: {
      name: listing.partnerName,
      email: "contact@partner.in",
      phone: "+91 90000 00000",
    },
  };
}

export function getListingDetail(listingId: string): ListingDetail | null {
  if (listingId === "LS-001284") return smashArenaCourtsDetail;
  const listing = listings.find((l) => l.id === listingId);
  if (!listing) return null;
  return buildDetailFromListing(listing);
}

export function getAllListingIds(): string[] {
  return listings.map((l) => l.id);
}