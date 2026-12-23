export type BookingStatus =
  | "Upcoming"
  | "Checked In"
  | "Completed"
  | "Cancelled";

export type PaymentStatus = "Paid" | "Refunded" | "Refund Pending" | "Failed";

export type Booking = {
  id: string;
  customer: string;
  email: string;
  phone: string;
  customerId: string;
  initials: string;
  listing: string;
  listingId: string;
  listingType: "Venue" | "Event" | "Adventure";
  partner: string;
  partnerId: string;
  city: string;
  date: string;
  timeSlot: string;
  amount: number;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  paymentMethod: string;
  createdAt: string;
  facility?: string;
};

export const bookingStats = {
  total: { value: "12,840", footnote: "+14.2% vs prev." },
  upcoming: { value: "2,486", footnote: "+8.4% vs prev." },
  completed: { value: "8,924", footnote: "69.5% rate" },
  checkedIn: { value: "184", footnote: "+12 in last hr" },
  cancelled: { value: "846", footnote: "-2.1% vs prev." },
};

export const bookings: Booking[] = [
  {
    id: "SPT-10284",
    customer: "Rahul Menon",
    email: "rahul.menon@gmail.com",
    phone: "+91 98470 22190",
    customerId: "CUS-40821",
    initials: "RM",
    listing: "Smash Arena",
    listingId: "LS-001284",
    listingType: "Venue",
    partner: "Smash Arena",
    partnerId: "PT-001284",
    city: "Kozhikode",
    date: "23 Dec 2026",
    timeSlot: "10:00 AM – 11:00 AM",
    amount: 1200,
    paymentStatus: "Paid",
    bookingStatus: "Upcoming",
    paymentMethod: "UPI",
    createdAt: "23 Dec 2026, 09:14 AM IST",
    facility: "Court 2 (Synthetic)",
  },
  {
    id: "SPT-10283",
    customer: "Arjun Nair",
    email: "arjun.nair@outlook.com",
    phone: "+91 97451 11804",
    customerId: "CUS-39104",
    initials: "AN",
    listing: "Elite Sports Club",
    listingId: "LS-001240",
    listingType: "Venue",
    partner: "Elite Sports Club",
    partnerId: "PT-001210",
    city: "Kochi",
    date: "23 Dec 2026",
    timeSlot: "11:00 AM – 12:00 PM",
    amount: 850,
    paymentStatus: "Paid",
    bookingStatus: "Completed",
    paymentMethod: "Card",
    createdAt: "22 Dec 2026, 08:40 PM IST",
    facility: "5-a-Side Turf A",
  },
  {
    id: "SPT-10282",
    customer: "Neha Thomas",
    email: "neha.thomas@gmail.com",
    phone: "+91 94462 77310",
    customerId: "CUS-41209",
    initials: "NT",
    listing: "WildTrail Adventure",
    listingId: "LS-001198",
    listingType: "Adventure",
    partner: "WildTrail Adventures",
    partnerId: "PT-001155",
    city: "Wayanad",
    date: "24 Dec 2026",
    timeSlot: "Full Day",
    amount: 2400,
    paymentStatus: "Paid",
    bookingStatus: "Upcoming",
    paymentMethod: "UPI",
    createdAt: "22 Dec 2026, 05:22 PM IST",
    facility: "Chembra Ridge Guided Trek",
  },
  {
    id: "SPT-10281",
    customer: "Vishnu Raj",
    email: "vishnu.raj@yahoo.in",
    phone: "+91 98950 66211",
    customerId: "CUS-38012",
    initials: "VR",
    listing: "Pro Badminton Arena",
    listingId: "LS-001175",
    listingType: "Venue",
    partner: "ProPlay Sports",
    partnerId: "PT-001112",
    city: "Bangalore",
    date: "22 Dec 2026",
    timeSlot: "06:00 PM – 07:00 PM",
    amount: 600,
    paymentStatus: "Refunded",
    bookingStatus: "Cancelled",
    paymentMethod: "NetBanking",
    createdAt: "21 Dec 2026, 03:18 PM IST",
    facility: "Court 1 (Wooden)",
  },
  {
    id: "SPT-10280",
    customer: "Anjali S",
    email: "anjali.s@gmail.com",
    phone: "+91 96331 55420",
    customerId: "CUS-40199",
    initials: "AS",
    listing: "City Sports Hub",
    listingId: "LS-001160",
    listingType: "Venue",
    partner: "City Sports Hub",
    partnerId: "PT-001098",
    city: "Kozhikode",
    date: "22 Dec 2026",
    timeSlot: "04:00 PM – 05:00 PM",
    amount: 950,
    paymentStatus: "Paid",
    bookingStatus: "Checked In",
    paymentMethod: "UPI",
    createdAt: "22 Dec 2026, 11:05 AM IST",
    facility: "Padel Court 1",
  },
  {
    id: "SPT-10279",
    customer: "Mohammed Faisal",
    email: "m.faisal@gmail.com",
    phone: "+91 98461 33980",
    customerId: "CUS-37450",
    initials: "MF",
    listing: "Weekend Cricket Tournament",
    listingId: "LS-001122",
    listingType: "Event",
    partner: "Elite Sports Club",
    partnerId: "PT-001210",
    city: "Kochi",
    date: "21 Dec 2026",
    timeSlot: "Event Ticket",
    amount: 799,
    paymentStatus: "Paid",
    bookingStatus: "Completed",
    paymentMethod: "Card",
    createdAt: "20 Dec 2026, 07:45 PM IST",
    facility: "Main Stadium Pitch",
  },
  {
    id: "SPT-10278",
    customer: "Divya Krishnan",
    email: "divya.k@gmail.com",
    phone: "+91 94955 41200",
    customerId: "CUS-41502",
    initials: "DK",
    listing: "Smash Arena",
    listingId: "LS-001284",
    listingType: "Venue",
    partner: "Smash Arena",
    partnerId: "PT-001284",
    city: "Kozhikode",
    date: "22 Dec 2026",
    timeSlot: "07:00 PM – 08:00 PM",
    amount: 1200,
    paymentStatus: "Failed",
    bookingStatus: "Cancelled",
    paymentMethod: "UPI",
    createdAt: "22 Dec 2026, 06:52 PM IST",
    facility: "Court 1 (Synthetic)",
  },
];

export type BookingTab = "All" | BookingStatus;

export const bookingTabCounts: Record<BookingTab, number> = {
  All: 12840,
  Upcoming: 2486,
  "Checked In": 184,
  Completed: 8924,
  Cancelled: 846,
};

export function formatBookingAmount(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}