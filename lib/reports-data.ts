export type ReportCategory =
  | "Revenue"
  | "Bookings"
  | "Partners"
  | "Customers"
  | "Payments"
  | "Operations";

export type ReportFormat = "CSV" | "Excel" | "PDF";

export type SavedReport = {
  id: string;
  name: string;
  category: ReportCategory;
  description: string;
  lastGenerated: string;
  format: ReportFormat;
  schedule: "On demand" | "Weekly" | "Monthly";
  generatedBy: string;
};

export type CityPerformanceRow = {
  city: string;
  bookings: number;
  revenue: number;
  growthPct: number;
};

export type SportMixRow = {
  sport: string;
  sharePct: number;
  bookings: number;
};

export const reportsAnalyticsKpis = {
  grossMerchandise: { value: "₹32,75,400", footnote: "+9.4% vs prior period" },
  totalBookings: { value: "12,840", footnote: "+18.6% vs prior period" },
  avgOrderValue: { value: "₹2,548", footnote: "+3.1% vs prior period" },
  conversionRate: { value: "4.8%", footnote: "Search → confirmed booking" },
  repeatCustomers: { value: "42%", footnote: "Booked again within 60 days" },
  cancelRate: { value: "6.2%", footnote: "Platform-wide cancellations" },
};

export const savedReports: SavedReport[] = [
  {
    id: "RPT-REV-001",
    name: "Monthly revenue summary",
    category: "Revenue",
    description: "GMV, commission, net partner share by city and sport.",
    lastGenerated: "22 Dec 2026, 06:00 AM",
    format: "Excel",
    schedule: "Monthly",
    generatedBy: "System",
  },
  {
    id: "RPT-BKG-014",
    name: "Booking funnel & conversion",
    category: "Bookings",
    description: "Views, slot holds, checkouts and confirmed bookings.",
    lastGenerated: "21 Dec 2026, 11:30 PM",
    format: "CSV",
    schedule: "Weekly",
    generatedBy: "Sportivad Admin",
  },
  {
    id: "RPT-PAY-008",
    name: "Payments & refunds ledger",
    category: "Payments",
    description: "Razorpay captures, failures and refund totals.",
    lastGenerated: "20 Dec 2026, 06:15 PM",
    format: "Excel",
    schedule: "Weekly",
    generatedBy: "System",
  },
  {
    id: "RPT-PRT-003",
    name: "Partner performance scorecard",
    category: "Partners",
    description: "Utilisation, ratings, payout totals per partner.",
    lastGenerated: "19 Dec 2026, 09:00 AM",
    format: "PDF",
    schedule: "Monthly",
    generatedBy: "Ananya Rao",
  },
  {
    id: "RPT-CUS-006",
    name: "Customer cohort retention",
    category: "Customers",
    description: "New vs returning users and 30/60/90-day retention.",
    lastGenerated: "18 Dec 2026, 08:00 AM",
    format: "CSV",
    schedule: "Monthly",
    generatedBy: "System",
  },
  {
    id: "RPT-OPS-002",
    name: "Support & SLA metrics",
    category: "Operations",
    description: "Ticket volume, resolution time and CSAT snapshot.",
    lastGenerated: "17 Dec 2026, 07:45 PM",
    format: "PDF",
    schedule: "On demand",
    generatedBy: "Ananya Rao",
  },
];

export const reportsListTotal = 42;

export type ReportCategoryTab = "All" | ReportCategory;

export const cityPerformance: CityPerformanceRow[] = [
  { city: "Kozhikode", bookings: 4280, revenue: 986400, growthPct: 14.2 },
  { city: "Kochi", bookings: 3642, revenue: 842100, growthPct: 11.8 },
  { city: "Thrissur", bookings: 1840, revenue: 412800, growthPct: 8.4 },
  { city: "Wayanad", bookings: 1260, revenue: 518200, growthPct: 22.1 },
  { city: "Malappuram", bookings: 980, revenue: 241600, growthPct: 6.5 },
];

export const sportMix: SportMixRow[] = [
  { sport: "Football / Turf", sharePct: 34, bookings: 4366 },
  { sport: "Badminton", sharePct: 22, bookings: 2825 },
  { sport: "Cricket Nets", sharePct: 18, bookings: 2311 },
  { sport: "Adventure", sharePct: 12, bookings: 1541 },
  { sport: "Padel / Other", sharePct: 14, bookings: 1797 },
];

export function formatReportAmount(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}