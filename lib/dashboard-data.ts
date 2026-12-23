import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  Building2,
  CalendarCheck,
  IndianRupee,
  MapPin,
  Users,
} from "lucide-react";

export type KpiCardData = {
  id: string;
  label: string;
  value: string;
  delta: string;
  icon: LucideIcon;
  sparklineStroke: string;
  sparklinePath: string;
  variant?: "default" | "pending";
  footnote?: string;
};

export const kpiCards: KpiCardData[] = [
  {
    id: "bookings",
    label: "Total Bookings",
    value: "12,840",
    delta: "+18.6%",
    icon: CalendarCheck,
    sparklineStroke: "#153D2E",
    sparklinePath: "M2 24L14 19L26 21L38 13L50 15L62 7L70 4",
  },
  {
    id: "revenue",
    label: "Total Revenue",
    value: "₹24,85,600",
    delta: "+12.4%",
    icon: IndianRupee,
    sparklineStroke: "#245B43",
    sparklinePath: "M2 22L14 20L26 16L38 17L50 11L62 9L70 5",
  },
  {
    id: "partners",
    label: "Active Partners",
    value: "486",
    delta: "+8.2%",
    icon: Building2,
    sparklineStroke: "#153D2E",
    sparklinePath: "M2 23L14 21L26 19L38 15L50 14L62 11L70 8",
  },
  {
    id: "listings",
    label: "Active Listings",
    value: "1,248",
    delta: "+14.3%",
    icon: MapPin,
    sparklineStroke: "#245B43",
    sparklinePath: "M2 24L14 22L26 18L38 14L50 12L62 8L70 6",
  },
  {
    id: "customers",
    label: "Registered Customers",
    value: "18,420",
    delta: "+22.8%",
    icon: Users,
    sparklineStroke: "#153D2E",
    sparklinePath: "M2 25L14 21L26 19L38 14L50 10L62 6L70 3",
  },
  {
    id: "pending",
    label: "Pending Approvals",
    value: "28",
    delta: "Needs attention.",
    icon: AlertCircle,
    sparklineStroke: "#D97706",
    sparklinePath: "M2 18L14 20L26 15L38 17L50 12L62 14L70 9",
    variant: "pending",
    footnote: "4 partners · 24 listings",
  },
];

export const distributionLegend = [
  { label: "Sports Venues", value: "52%", color: "bg-primary" },
  { label: "Events", value: "28%", color: "bg-secondary" },
  { label: "Adventures", value: "20%", color: "bg-accent-lime border border-primary" },
];

export const pendingPartners = [
  {
    name: "Smash Arena",
    category: "Sports Venue",
    location: "Kozhikode",
    submitted: "Today",
  },
  {
    name: "WildTrail Adventures",
    category: "Adventure",
    location: "Wayanad",
    submitted: "Yesterday",
  },
  {
    name: "Elite Sports Club",
    category: "Sports Venue",
    location: "Bangalore",
    submitted: "2 days ago",
  },
  {
    name: "ActiveFit Academy",
    category: "Sports Academy",
    location: "Kochi",
    submitted: "3 days ago",
  },
];

export const pendingListings = [
  {
    title: "Greenfield 5s Turf Arena",
    meta: "Smash Arena · Sports Venue · 28 mins ago",
  },
  {
    title: "BWF Pro Badminton Courts",
    meta: "Elite Sports Club · Sports Venue · 2 hours ago",
  },
  {
    title: "Chembra Ridge Sunrise Trek",
    meta: "WildTrail Adventures · Adventure · 5 hours ago",
  },
  {
    title: "Southside Glass Padel Club",
    meta: "ActiveFit Academy · Sports Venue · Yesterday",
  },
];

export type BookingRow = {
  id: string;
  customer: string;
  venue: string;
  date: string;
  amount: string;
  paymentStatus: "Paid" | "Refunded";
  bookingStatus: "Upcoming" | "Completed" | "Cancelled" | "Checked In";
};

export const recentBookings: BookingRow[] = [
  {
    id: "#SPT-10284",
    customer: "Rahul Menon",
    venue: "Smash Arena",
    date: "23 Dec 2026",
    amount: "₹1,200",
    paymentStatus: "Paid",
    bookingStatus: "Upcoming",
  },
  {
    id: "#SPT-10283",
    customer: "Arjun Nair",
    venue: "Elite Sports Club",
    date: "23 Dec 2026",
    amount: "₹850",
    paymentStatus: "Paid",
    bookingStatus: "Completed",
  },
  {
    id: "#SPT-10282",
    customer: "Neha Thomas",
    venue: "WildTrail Adventure",
    date: "22 Dec 2026",
    amount: "₹2,400",
    paymentStatus: "Paid",
    bookingStatus: "Upcoming",
  },
  {
    id: "#SPT-10281",
    customer: "Vishnu Raj",
    venue: "Pro Badminton Arena",
    date: "22 Dec 2026",
    amount: "₹600",
    paymentStatus: "Refunded",
    bookingStatus: "Cancelled",
  },
  {
    id: "#SPT-10280",
    customer: "Anjali S",
    venue: "City Sports Hub",
    date: "22 Dec 2026",
    amount: "₹950",
    paymentStatus: "Paid",
    bookingStatus: "Checked In",
  },
];

export type PlatformActivityIcon =
  | "badge-check"
  | "file-plus-2"
  | "calendar-check"
  | "rotate-ccw"
  | "user-plus";

export const platformActivity: {
  title: string;
  description: string;
  time: string;
  tone: "success" | "amber";
  icon: PlatformActivityIcon;
}[] = [
  {
    title: "Partner approved.",
    description: "Malabar Turf Hub verified by Super Admin",
    time: "12m ago",
    tone: "success",
    icon: "badge-check",
  },
  {
    title: "New listing submitted.",
    description: "Greenfield 5s Turf Arena added by Smash Arena",
    time: "28m ago",
    tone: "amber",
    icon: "file-plus-2",
  },
  {
    title: "Booking completed.",
    description: "#SPT-10283 · Arjun Nair at Elite Sports Club",
    time: "1h ago",
    tone: "success",
    icon: "calendar-check",
  },
  {
    title: "Refund processed.",
    description: "₹600 returned for #SPT-10281",
    time: "2h ago",
    tone: "amber",
    icon: "rotate-ccw",
  },
  {
    title: "Customer registered.",
    description: "Meera Krishnan joined from Kochi",
    time: "3h ago",
    tone: "success",
    icon: "user-plus",
  },
];

export const topCities = [
  { city: "Kozhikode", revenue: "₹7,42,000", width: "w-full" },
  { city: "Bangalore", revenue: "₹6,85,400", width: "w-11/12" },
  { city: "Kochi", revenue: "₹5,18,200", width: "w-9/12" },
  { city: "Chennai", revenue: "₹3,44,000", width: "w-7/12" },
  { city: "Wayanad", revenue: "₹1,96,000", width: "w-1/3" },
];

export const headerNotifications = [
  {
    title: "Smash Arena submitted partner KYC documents.",
    time: "14 mins ago",
  },
  {
    title: "Refund #SPT-10281 (₹600) settled to customer.",
    time: "1 hour ago",
  },
  {
    title: "4 new venue listings awaiting review.",
    time: "3 hours ago",
  },
];