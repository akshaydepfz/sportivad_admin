import {
  customers,
  formatCustomerSpend,
  type Customer,
} from "@/lib/customers-data";
import { THUMB_BADMINTON, THUMB_TREK } from "@/lib/listings-data";

export type CustomerDetailTab =
  | "overview"
  | "bookings"
  | "payments"
  | "wishlist"
  | "co-player"
  | "activity";

export type CustomerBookingRow = {
  id: string;
  listing: string;
  listingType: "Venue" | "Event" | "Adventure";
  partner: string;
  date: string;
  amount: number;
  paymentMethod: string;
  status: "Completed" | "Cancelled" | "Upcoming" | "Checked In";
};

export type CustomerPaymentRow = {
  txnId: string;
  bookingId: string;
  amount: number;
  method: string;
  gateway: string;
  date: string;
  status: "Successful" | "Pending" | "Failed";
};

export type WishlistItem = {
  title: string;
  type: string;
  city: string;
  thumbnail: string;
};

export type CoPlayerRow = {
  title: string;
  sport: string;
  date: string;
  status: string;
};

export type ActivityEvent = {
  title: string;
  time: string;
};

export type CustomerDetail = {
  customer: Customer;
  verified: boolean;
  phone: string;
  email: string;
  state: string;
  country: string;
  joinedLabel: string;
  joinedAt: string;
  lastActiveLabel: string;
  completedBookings: number;
  cancelledBookings: number;
  averageBookingValue: string;
  spendVenuesPct: number;
  spendEventsPct: number;
  successfulPayments: number;
  recentBookings: CustomerBookingRow[];
  allBookings: CustomerBookingRow[];
  bookingListTotal: number;
  payments: CustomerPaymentRow[];
  wishlist: WishlistItem[];
  coPlayerMatches: CoPlayerRow[];
  activity: ActivityEvent[];
};

const rahulDetail: CustomerDetail = {
  customer: customers[0]!,
  verified: true,
  phone: "+91 98765 43210",
  email: "rahul.menon@example.com",
  state: "Kerala",
  country: "India",
  joinedLabel: "Joined 12 March 2025",
  joinedAt: "12 March 2025, 10:42 AM IST",
  lastActiveLabel: "Last active: Today, 10:42 AM",
  completedBookings: 19,
  cancelledBookings: 3,
  averageBookingValue: "₹768.75",
  spendVenuesPct: 72,
  spendEventsPct: 28,
  successfulPayments: 19,
  bookingListTotal: 24,
  recentBookings: [
    {
      id: "BK-10482",
      listing: "Calicut Sports Arena",
      listingType: "Venue",
      partner: "Calicut Sports Arena",
      date: "22 Dec 2026",
      amount: 2000,
      paymentMethod: "UPI",
      status: "Completed",
    },
    {
      id: "BK-10419",
      listing: "Malabar Badminton Club",
      listingType: "Venue",
      partner: "Malabar Badminton Club",
      date: "18 Dec 2026",
      amount: 800,
      paymentMethod: "Card",
      status: "Completed",
    },
    {
      id: "BK-10375",
      listing: "Wayanad Trail Trek",
      listingType: "Adventure",
      partner: "Wayanad Adventure Park",
      date: "12 Dec 2026",
      amount: 1500,
      paymentMethod: "UPI",
      status: "Cancelled",
    },
    {
      id: "BK-10290",
      listing: "Kochi Padel Club",
      listingType: "Venue",
      partner: "City Sports Hub",
      date: "24 Nov 2026",
      amount: 1200,
      paymentMethod: "Card",
      status: "Completed",
    },
  ],
  allBookings: [
    {
      id: "BK-10482",
      listing: "Calicut Sports Arena",
      listingType: "Venue",
      partner: "Calicut Sports Arena",
      date: "22 Dec 2026",
      amount: 2000,
      paymentMethod: "UPI",
      status: "Completed",
    },
    {
      id: "BK-10419",
      listing: "Malabar Badminton Club",
      listingType: "Venue",
      partner: "Malabar Badminton Club",
      date: "18 Dec 2026",
      amount: 800,
      paymentMethod: "Card",
      status: "Completed",
    },
    {
      id: "BK-10375",
      listing: "Wayanad Trail Trek",
      listingType: "Adventure",
      partner: "Wayanad Adventure Park",
      date: "12 Dec 2026",
      amount: 1500,
      paymentMethod: "UPI",
      status: "Cancelled",
    },
    {
      id: "BK-10290",
      listing: "Kochi Padel Club",
      listingType: "Venue",
      partner: "City Sports Hub",
      date: "24 Nov 2026",
      amount: 1200,
      paymentMethod: "Card",
      status: "Completed",
    },
    {
      id: "BK-10244",
      listing: "Smash Arena",
      listingType: "Venue",
      partner: "Smash Arena",
      date: "08 Nov 2026",
      amount: 1200,
      paymentMethod: "UPI",
      status: "Completed",
    },
  ],
  payments: [
    {
      txnId: "TXN-2026-00124",
      bookingId: "BK-10482",
      amount: 2000,
      method: "UPI",
      gateway: "Razorpay · pay_P9xK2mN8vQ / order_P9xJ1kL4mN",
      date: "22 Dec 2026",
      status: "Successful",
    },
    {
      txnId: "TXN-2026-00098",
      bookingId: "BK-10419",
      amount: 800,
      method: "Card",
      gateway: "Razorpay · pay_P9wH4cR2mN11 / order_P9wG3qP1kL08",
      date: "18 Dec 2026",
      status: "Successful",
    },
    {
      txnId: "TXN-2026-00064",
      bookingId: "BK-10375",
      amount: 1500,
      method: "UPI",
      gateway: "Razorpay · pay_P9uF2nQ8kP44 / order_P9uE1mL7wX22",
      date: "12 Dec 2026",
      status: "Successful",
    },
  ],
  wishlist: [
    {
      title: "Kochi Padel Club",
      type: "Sports Venue",
      city: "Kochi",
      thumbnail: THUMB_BADMINTON,
    },
    {
      title: "Smash Arena – Badminton Courts",
      type: "Sports Venue",
      city: "Kozhikode",
      thumbnail: THUMB_BADMINTON,
    },
    {
      title: "Wayanad Trail Trek",
      type: "Adventure",
      city: "Wayanad",
      thumbnail: THUMB_TREK,
    },
    {
      title: "Elite Football Turf",
      type: "Sports Venue",
      city: "Kochi",
      thumbnail: THUMB_BADMINTON,
    },
  ],
  coPlayerMatches: [
    {
      title: "7v7 Football — Evening Slot",
      sport: "Football",
      date: "20 Dec 2026, 08:15 PM",
      status: "Joined",
    },
    {
      title: "Badminton Doubles — Open Match",
      sport: "Badminton",
      date: "05 Nov 2026, 07:00 PM",
      status: "Completed",
    },
  ],
  activity: [
    {
      title: "Booking completed at Calicut Sports Arena",
      time: "22 Dec 2026, 06:00 PM",
    },
    {
      title: "Co-Player match joined (7v7 Football)",
      time: "20 Dec 2026, 08:15 PM",
    },
    {
      title: "Wishlist item added (Kochi Padel Club)",
      time: "17 Dec 2026, 11:20 AM",
    },
    {
      title: "Booking created (BK-10482)",
      time: "16 Dec 2026, 04:05 PM",
    },
    {
      title: "Phone number verified & customer registered",
      time: "12 Mar 2025, 10:42 AM",
    },
  ],
};

function buildDetailFromCustomer(customer: Customer): CustomerDetail {
  const avg =
    customer.bookings > 0
      ? formatCustomerSpend(Math.round(customer.spent / customer.bookings))
      : "₹0";
  const completed = Math.max(customer.bookings - 1, 0);
  const row: CustomerBookingRow = {
    id: `BK-${customer.id.slice(-5)}`,
    listing: customer.city === "Kozhikode" ? "Smash Arena" : "City Sports Hub",
    listingType: "Venue",
    partner: "Sportivad Partner",
    date: customer.lastActive,
    amount: customer.spent > 0 ? Math.round(customer.spent / Math.max(customer.bookings, 1)) : 0,
    paymentMethod: "UPI",
    status: customer.status === "Suspended" ? "Cancelled" : "Completed",
  };

  return {
    customer,
    verified: customer.status === "Active",
    phone: customer.phone,
    email: customer.email,
    state: "Kerala",
    country: "India",
    joinedLabel: `Joined ${customer.regDate}`,
    joinedAt: `${customer.regDate}, 10:00 AM IST`,
    lastActiveLabel: `Last active: ${customer.lastActive}`,
    completedBookings: completed,
    cancelledBookings: customer.bookings > 0 ? 1 : 0,
    averageBookingValue: avg,
    spendVenuesPct: 80,
    spendEventsPct: 20,
    successfulPayments: completed,
    bookingListTotal: customer.bookings,
    recentBookings: customer.bookings > 0 ? [row] : [],
    allBookings: customer.bookings > 0 ? [row] : [],
    payments: [],
    wishlist: [],
    coPlayerMatches: [],
    activity: [
      {
        title: `Customer profile updated (${customer.id})`,
        time: customer.lastActive,
      },
      {
        title: `Registered on Sportivad`,
        time: customer.regDate,
      },
    ],
  };
}

export function getCustomerDetail(customerId: string): CustomerDetail | null {
  if (customerId === "CUS-10284") return rahulDetail;
  const customer = customers.find((c) => c.id === customerId);
  if (!customer) return null;
  return buildDetailFromCustomer(customer);
}

export function getAllCustomerIds(): string[] {
  return customers.map((c) => c.id);
}

export { formatCustomerSpend };