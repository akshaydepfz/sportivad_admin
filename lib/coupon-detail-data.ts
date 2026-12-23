import {
  coupons,
  formatRupee,
  type CouponSummary,
} from "@/lib/coupons-data";
import { couponListRows } from "@/lib/promotions-data";

export type RedemptionStatus = "Applied" | "Refunded";

export type RedemptionRow = {
  customerName: string;
  customerId: string;
  bookingId: string;
  discountApplied: number;
  bookingAmount: number;
  redemptionDate: string;
  status: RedemptionStatus;
};

export type CouponStats = {
  totalRedemptions: number;
  remainingUsage: number;
  totalDiscountGiven: number;
  avgDiscountPerRedemption: number;
  uniqueCustomers: number;
};

export type CouponDetail = {
  coupon: CouponSummary;
  stats: CouponStats;
  redemptions: RedemptionRow[];
  redemptionTotal: number;
};

const sport20Redemptions: RedemptionRow[] = [
  {
    customerName: "Rahul Menon",
    customerId: "CUS-10284",
    bookingId: "BK-88421",
    discountApplied: 200,
    bookingAmount: 1200,
    redemptionDate: "22 Dec 2026, 08:15 PM",
    status: "Applied",
  },
  {
    customerName: "Arjun Nair",
    customerId: "CUS-10285",
    bookingId: "BK-88410",
    discountApplied: 160,
    bookingAmount: 800,
    redemptionDate: "22 Dec 2026, 04:30 PM",
    status: "Applied",
  },
  {
    customerName: "Nikhil Das",
    customerId: "CUS-10286",
    bookingId: "BK-88392",
    discountApplied: 120,
    bookingAmount: 600,
    redemptionDate: "21 Dec 2026, 09:05 PM",
    status: "Applied",
  },
  {
    customerName: "Vishnu Raj",
    customerId: "CUS-10287",
    bookingId: "BK-88344",
    discountApplied: 200,
    bookingAmount: 1500,
    redemptionDate: "20 Dec 2026, 06:45 PM",
    status: "Refunded",
  },
];

const sport20Detail: CouponDetail = {
  coupon: coupons[0]!,
  stats: {
    totalRedemptions: 340,
    remainingUsage: 660,
    totalDiscountGiven: 54400,
    avgDiscountPerRedemption: 160,
    uniqueCustomers: 284,
  },
  redemptions: sport20Redemptions,
  redemptionTotal: 340,
};

function buildDetailFromCoupon(coupon: CouponSummary): CouponDetail {
  const redemptions = 12;
  const used = Math.min(redemptions, coupon.totalUsageLimit);
  return {
    coupon,
    stats: {
      totalRedemptions: used,
      remainingUsage: coupon.totalUsageLimit - used,
      totalDiscountGiven: used * 80,
      avgDiscountPerRedemption: 80,
      uniqueCustomers: Math.max(used - 2, 1),
    },
    redemptions: [
      {
        customerName: "Sample Customer",
        customerId: "CUS-10001",
        bookingId: "BK-88001",
        discountApplied: 80,
        bookingAmount: 500,
        redemptionDate: coupon.createdDate,
        status: "Applied",
      },
    ],
    redemptionTotal: used,
  };
}

function summaryFromListRow(code: string): CouponSummary | null {
  const row = couponListRows.find((r) => r.code === code);
  if (!row) return null;
  const existing = coupons.find((c) => c.code === code);
  if (existing) return { ...existing, title: row.name, status: row.status };
  return {
    code: row.code,
    title: row.name,
    status: row.status,
    createdDate: "01 Dec 2026",
    summaryLine: `${row.discountValue} off eligible bookings`,
    discountType:
      row.discountType === "Percentage" ? "Percentage Discount" : "Flat Discount",
    discountValue: row.discountValue,
    minBooking: row.minBooking,
    maxDiscount: row.maxDiscount,
    perCustomerLimit: row.usageType === "First Booking" ? 1 : 2,
    totalUsageLimit: row.limit,
    validFrom: row.validityLabel.split(" – ")[0] ?? row.validityLabel,
    validTo: row.validityLabel.split(" – ")[1] ?? row.validityLabel,
    categories: "All Categories",
    eligibility:
      row.usageType === "First Booking" ? "First-time customers" : "All Customers",
  };
}

export function getCouponDetail(code: string): CouponDetail | null {
  const normalized = code.toUpperCase();
  if (normalized === "SPORT20") return sport20Detail;
  const coupon = summaryFromListRow(normalized) ?? coupons.find((c) => c.code === normalized);
  if (!coupon) return null;
  return buildDetailFromCoupon(coupon);
}

export function getAllCouponCodes(): string[] {
  return couponListRows.map((c) => c.code);
}

export { formatRupee };