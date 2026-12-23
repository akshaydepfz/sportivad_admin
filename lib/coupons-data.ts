export type CouponStatus = "Active" | "Scheduled" | "Expired" | "Disabled";

export type CouponSummary = {
  code: string;
  title: string;
  status: CouponStatus;
  createdDate: string;
  summaryLine: string;
  discountType: "Percentage Discount" | "Flat Discount";
  discountValue: string;
  minBooking: number;
  maxDiscount: number | null;
  perCustomerLimit: number;
  totalUsageLimit: number;
  validFrom: string;
  validTo: string;
  categories: string;
  eligibility: string;
};

export const coupons: CouponSummary[] = [
  {
    code: "SPORT20",
    title: "Sports Special",
    status: "Active",
    createdDate: "12 Dec 2026",
    summaryLine: "20% off up to ₹200 on bookings above ₹500",
    discountType: "Percentage Discount",
    discountValue: "20%",
    minBooking: 500,
    maxDiscount: 200,
    perCustomerLimit: 2,
    totalUsageLimit: 1000,
    validFrom: "15 Dec 2026, 00:00",
    validTo: "31 Dec 2026, 23:59 IST",
    categories: "All Categories",
    eligibility: "All Customers",
  },
  {
    code: "WELCOME100",
    title: "New User Offer",
    status: "Active",
    createdDate: "01 Dec 2026",
    summaryLine: "₹100 off first booking above ₹399",
    discountType: "Flat Discount",
    discountValue: "₹100",
    minBooking: 399,
    maxDiscount: null,
    perCustomerLimit: 1,
    totalUsageLimit: 5000,
    validFrom: "01 Dec 2026, 00:00",
    validTo: "31 Mar 2027, 23:59 IST",
    categories: "Venues",
    eligibility: "First-time customers",
  },
  {
    code: "FLAT50",
    title: "Weekend Flash",
    status: "Scheduled",
    createdDate: "20 Dec 2026",
    summaryLine: "Flat ₹50 off weekend venue bookings",
    discountType: "Flat Discount",
    discountValue: "₹50",
    minBooking: 299,
    maxDiscount: null,
    perCustomerLimit: 1,
    totalUsageLimit: 2000,
    validFrom: "26 Dec 2026, 00:00",
    validTo: "28 Dec 2026, 23:59 IST",
    categories: "Venues",
    eligibility: "All Customers",
  },
];

export function formatRupee(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}