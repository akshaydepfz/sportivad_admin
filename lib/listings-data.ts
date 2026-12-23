export type ListingStatus =
  | "Under Review"
  | "Published"
  | "Draft"
  | "Rejected"
  | "Hidden"
  | "Archived";

export type ListingType = "Venue" | "Event" | "Adventure";

export type Listing = {
  id: string;
  title: string;
  partnerInitials: string;
  partnerName: string;
  type: ListingType;
  category: string;
  city: string;
  price: string;
  createdDate: string;
  status: ListingStatus;
  featured: boolean;
  thumbnail: string;
};

export const listingStats = {
  total: { value: "1,248", footnote: "Across 18 cities" },
  published: { value: "986", footnote: "79.0% live on platform" },
  underReview: { value: "42", footnote: "Requires moderation" },
  draft: { value: "124", footnote: "Incomplete setup" },
  rejected: { value: "96", footnote: "Policy or KYC issues" },
};

export const THUMB_BADMINTON =
  "https://lh3.googleusercontent.com/aida/ALJJyrAko4pfxGi2GWAIIL2UgHWtqzQREm08bi3YlFFSMuJE0__X1mMVa3_f7fRomClZbW6XlfrKcTO9rQCVdMwgLTlqJ4W_nmLDnckNEDi8IB-a1TvsRGpKOG1ZyELPzP5xOkst-Nb1KFfN1GpydH7rN3bi-G75vim61LM5Bjv_0fs9tcuF5_S7I62NmUVTBKmGso_H9dBOEEJsh9vkwyqi24XilFaMuPgKI5XXMJMZjQ5Dn_laVezg8vdhI7Cx5w";

export const THUMB_TREK =
  "https://lh3.googleusercontent.com/aida/ALJJyrDPTPAW60Zy4cQ5Ps39Gb11P-2GlmDuR-x47Vn_8uMrYIdHo6JGedpXVgAlIuE9ru2fByzvYc4T-99xaVAedGXNWdDrxsEEmaloC-Z9_W3cfROAl58NJnBItiPPSPxy2T9x7MyO-1coKYzCOkNVyoe9RBIih67sFrfN7Kg8-Tog1ra0ahM2ADy5j-RXoKrq1YtTMIQjrEWb9wBWqKpuDOldHFj2mDEkwcVuxXGcrzighx1MsoaUIl8lRQc2";

export const listings: Listing[] = [
  {
    id: "LS-001284",
    title: "Smash Arena – Badminton Courts",
    partnerInitials: "SA",
    partnerName: "Smash Arena",
    type: "Venue",
    category: "Sports Venue",
    city: "Kozhikode",
    price: "₹500/hr",
    createdDate: "23 Dec 2026",
    status: "Under Review",
    featured: false,
    thumbnail: THUMB_BADMINTON,
  },
  {
    id: "LS-001283",
    title: "Weekend Cricket Tournament",
    partnerInitials: "ES",
    partnerName: "Elite Sports Club",
    type: "Event",
    category: "Tournaments & Marathons",
    city: "Bangalore",
    price: "₹799/p",
    createdDate: "22 Dec 2026",
    status: "Published",
    featured: true,
    thumbnail: THUMB_BADMINTON,
  },
  {
    id: "LS-001282",
    title: "Wayanad Mountain Trek",
    partnerInitials: "WT",
    partnerName: "WildTrail Adventures",
    type: "Adventure",
    category: "Outdoor Adventures",
    city: "Wayanad",
    price: "₹1,499/p",
    createdDate: "21 Dec 2026",
    status: "Published",
    featured: true,
    thumbnail: THUMB_TREK,
  },
  {
    id: "LS-001281",
    title: "Indoor Football Arena",
    partnerInitials: "PP",
    partnerName: "ProPlay Sports",
    type: "Venue",
    category: "Sports Venue",
    city: "Kochi",
    price: "₹1,000/hr",
    createdDate: "20 Dec 2026",
    status: "Under Review",
    featured: false,
    thumbnail: THUMB_TREK,
  },
  {
    id: "LS-001280",
    title: "Summer Badminton Championship",
    partnerInitials: "SA",
    partnerName: "Smash Arena",
    type: "Event",
    category: "Tournaments & Marathons",
    city: "Kozhikode",
    price: "₹499/p",
    createdDate: "19 Dec 2026",
    status: "Rejected",
    featured: false,
    thumbnail: THUMB_BADMINTON,
  },
  {
    id: "LS-001279",
    title: "Beach Adventure Package",
    partnerInitials: "OA",
    partnerName: "Ocean Adventures",
    type: "Adventure",
    category: "Tour Packages",
    city: "Kannur",
    price: "₹2,499/p",
    createdDate: "18 Dec 2026",
    status: "Draft",
    featured: false,
    thumbnail: THUMB_TREK,
  },
];

export type ListingTab =
  | "All"
  | "Under Review"
  | "Published"
  | "Draft"
  | "Rejected"
  | "Hidden"
  | "Archived";

export const listingTabCounts: Record<ListingTab, number> = {
  All: 1248,
  "Under Review": 42,
  Published: 986,
  Draft: 124,
  Rejected: 96,
  Hidden: 18,
  Archived: 12,
};

export type ListingTypeTab = "All" | ListingType;

export const listingTypeCounts: Record<ListingTypeTab, number> = {
  All: 1248,
  Venue: 824,
  Event: 264,
  Adventure: 160,
};