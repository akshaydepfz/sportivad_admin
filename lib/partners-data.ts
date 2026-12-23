export type PartnerStatus = "Under Review" | "Approved" | "Rejected" | "Suspended";

export type KycDocument = {
  id: string;
  type: "PDF" | "IMG";
  title: string;
  subtitle: string;
  status: "Pending" | "Verified";
};

export type Partner = {
  id: string;
  initials: string;
  name: string;
  legalName: string;
  category: string;
  city: string;
  state: string;
  contactName: string;
  email: string;
  phone: string;
  appliedDate: string;
  status: PartnerStatus;
  gstin?: string;
  address?: string;
  kyc?: KycDocument[];
};

export const partnerStats = {
  total: { value: "486", delta: "+12.4% this month" },
  pending: { value: "28", label: "Require verification" },
  approved: { value: "412", delta: "+8.6% this month" },
  rejected: { value: "46", label: "This month" },
};

export const partners: Partner[] = [
  {
    id: "PT-001284",
    initials: "SA",
    name: "Smash Arena",
    legalName: "Smash Arena Sports LLP",
    category: "Sports Venue",
    city: "Kozhikode",
    state: "Kerala",
    contactName: "Rahul Menon",
    email: "rahul@smasharena.in",
    phone: "+91 98470 11223",
    appliedDate: "23 Dec 2026",
    status: "Under Review",
    gstin: "32AAJFS4829K1Z4",
    address: "Plot 14, Mavoor Road, Near Cyberpark, Kozhikode, Kerala 673016",
    kyc: [
      {
        id: "pan",
        type: "PDF",
        title: "PAN Document",
        subtitle: "Uploaded 23 Dec 2026 · AAJFS4829K",
        status: "Pending",
      },
      {
        id: "aadhaar",
        type: "IMG",
        title: "Identity Proof (Aadhaar)",
        subtitle: "Uploaded 23 Dec 2026 · Verified Partner",
        status: "Verified",
      },
      {
        id: "registration",
        type: "PDF",
        title: "Business Registration",
        subtitle: "Uploaded 23 Dec 2026 · LLP Certificate",
        status: "Pending",
      },
    ],
  },
  {
    id: "PT-001283",
    initials: "WT",
    name: "WildTrail Adventures",
    legalName: "WildTrail Eco Expeditions Pvt Ltd",
    category: "Outdoor Adventures",
    city: "Wayanad",
    state: "Kerala",
    contactName: "Arjun Nair",
    email: "arjun@wildtrail.in",
    phone: "+91 94471 88390",
    appliedDate: "22 Dec 2026",
    status: "Under Review",
    gstin: "32AABCW1234F1Z2",
    address: "Kalladi Junction, Sultan Bathery, Wayanad, Kerala 673592",
    kyc: [
      {
        id: "pan",
        type: "PDF",
        title: "PAN Document",
        subtitle: "Uploaded 22 Dec 2026 · AABCW1234F",
        status: "Pending",
      },
      {
        id: "aadhaar",
        type: "IMG",
        title: "Identity Proof (Aadhaar)",
        subtitle: "Uploaded 22 Dec 2026",
        status: "Pending",
      },
      {
        id: "registration",
        type: "PDF",
        title: "Business Registration",
        subtitle: "Uploaded 22 Dec 2026 · Pvt Ltd Certificate",
        status: "Pending",
      },
    ],
  },
  {
    id: "PT-001282",
    initials: "ES",
    name: "Elite Sports Club",
    legalName: "Elite Turf & Courts Pvt Ltd",
    category: "Sports Venue",
    city: "Bangalore",
    state: "Karnataka",
    contactName: "Vishal Kumar",
    email: "vishal@elitesports.in",
    phone: "+91 99001 44512",
    appliedDate: "21 Dec 2026",
    status: "Approved",
  },
  {
    id: "PT-001281",
    initials: "AF",
    name: "ActiveFit Academy",
    legalName: "ActiveFit Coaching LLP",
    category: "Sports Academy",
    city: "Kochi",
    state: "Kerala",
    contactName: "Anjali Thomas",
    email: "anjali@activefit.in",
    phone: "+91 97450 22319",
    appliedDate: "20 Dec 2026",
    status: "Approved",
  },
  {
    id: "PT-001280",
    initials: "PP",
    name: "ProPlay Fitness",
    legalName: "ProPlay Wellness Studio",
    category: "Gym",
    city: "Chennai",
    state: "Tamil Nadu",
    contactName: "Karthik Raj",
    email: "karthik@proplayfit.in",
    phone: "+91 98400 77812",
    appliedDate: "19 Dec 2026",
    status: "Rejected",
  },
  {
    id: "PT-001279",
    initials: "GV",
    name: "Green Valley Tours",
    legalName: "Green Valley Eco Travels",
    category: "Tour Packages",
    city: "Wayanad",
    state: "Kerala",
    contactName: "Nikhil Das",
    email: "nikhil@greenvalleytours.in",
    phone: "+91 94950 66104",
    appliedDate: "18 Dec 2026",
    status: "Suspended",
  },
];

export type PartnerTab = "All" | "Under Review" | "Approved" | "Rejected" | "Suspended";

export const partnerTabCounts: Record<PartnerTab, number> = {
  All: 486,
  "Under Review": 28,
  Approved: 412,
  Rejected: 46,
  Suspended: 12,
};