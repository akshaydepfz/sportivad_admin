import type { CouponStatus } from "@/lib/coupons-data";

export type PromoSectionTab = "banners" | "coupons";

export type BannerStatus = "Active" | "Scheduled" | "Expired" | "Draft";

export type BannerPlacement =
  | "Home Screen"
  | "Sports Category"
  | "Events"
  | "Adventures";

export type PromotionalBanner = {
  id: string;
  title: string;
  description: string;
  placement: BannerPlacement;
  sortOrder: number;
  status: BannerStatus;
  startDate: string;
  endDate: string;
  updatedAt: string;
};

export type CouponListRow = {
  code: string;
  name: string;
  status: CouponStatus;
  discountType: "Percentage" | "Fixed";
  discountValue: string;
  minBooking: number;
  maxDiscount: number | null;
  used: number;
  limit: number;
  validityLabel: string;
  usageType: "Multi-use" | "First Booking";
};

export const promotionStats = {
  banners: {
    active: { value: "12", footnote: "Live in customer app" },
    scheduled: { value: "5", footnote: "Upcoming campaigns" },
    expired: { value: "7", footnote: "Past campaign runs" },
    total: 24,
  },
  coupons: {
    total: { value: "36", footnote: "Configured campaigns" },
    active: { value: "14", footnote: "Currently redeemable" },
    scheduled: { value: "4", footnote: "Upcoming offers" },
    redemptions: { value: "2,840", footnote: "+12.4% vs last month" },
    discountGiven: { value: "₹1,85,400", footnote: "Lifetime discount value" },
    tabTotal: 36,
  },
};

export const promotionalBanners: PromotionalBanner[] = [
  {
    id: "BNR-001",
    title: "Summer Sports Festival",
    description:
      "Flat 20% off weekend turf & court bookings across top venues in Kerala.",
    placement: "Home Screen",
    sortOrder: 1,
    status: "Active",
    startDate: "15 Dec 2026",
    endDate: "31 Dec 2026",
    updatedAt: "22 Dec 2026",
  },
  {
    id: "BNR-002",
    title: "Discover Adventure Deals",
    description:
      "New Year guided trekking, kayaking, and trail expeditions across Wayanad & Munnar.",
    placement: "Home Screen",
    sortOrder: 2,
    status: "Scheduled",
    startDate: "01 Jan 2027",
    endDate: "31 Jan 2027",
    updatedAt: "21 Dec 2026",
  },
  {
    id: "BNR-003",
    title: "Weekend Football Special",
    description:
      "Use code WEEKEND15 for 15% off prime evening 5v5 and 7v7 turf slots.",
    placement: "Sports Category",
    sortOrder: 3,
    status: "Active",
    startDate: "10 Dec 2026",
    endDate: "28 Dec 2026",
    updatedAt: "20 Dec 2026",
  },
  {
    id: "BNR-004",
    title: "New User Welcome Offer",
    description:
      "₹100 instant discount on your first badminton or padel court reservation.",
    placement: "Home Screen",
    sortOrder: 4,
    status: "Expired",
    startDate: "01 Nov 2026",
    endDate: "30 Nov 2026",
    updatedAt: "01 Dec 2026",
  },
];

export const couponListRows: CouponListRow[] = [
  {
    code: "SPORT20",
    name: "Sports Special",
    status: "Active",
    discountType: "Percentage",
    discountValue: "20%",
    minBooking: 500,
    maxDiscount: 200,
    used: 340,
    limit: 1000,
    validityLabel: "15 Dec – 31 Dec",
    usageType: "Multi-use",
  },
  {
    code: "WELCOME100",
    name: "New User Offer",
    status: "Active",
    discountType: "Fixed",
    discountValue: "₹100",
    minBooking: 299,
    maxDiscount: 100,
    used: 820,
    limit: 1000,
    validityLabel: "01 Dec – 31 Dec",
    usageType: "First Booking",
  },
  {
    code: "WEEKEND15",
    name: "Weekend Deal",
    status: "Scheduled",
    discountType: "Percentage",
    discountValue: "15%",
    minBooking: 800,
    maxDiscount: 250,
    used: 125,
    limit: 500,
    validityLabel: "01 Jan – 31 Jan",
    usageType: "Multi-use",
  },
  {
    code: "PLAY50",
    name: "Player Offer",
    status: "Expired",
    discountType: "Fixed",
    discountValue: "₹50",
    minBooking: 199,
    maxDiscount: 50,
    used: 450,
    limit: 500,
    validityLabel: "01 Nov – 30 Nov",
    usageType: "Multi-use",
  },
  {
    code: "FLAT50",
    name: "Weekend Flash",
    status: "Scheduled",
    discountType: "Fixed",
    discountValue: "₹50",
    minBooking: 299,
    maxDiscount: 50,
    used: 0,
    limit: 2000,
    validityLabel: "26 Dec – 28 Dec",
    usageType: "Multi-use",
  },
];

export type BannerTab = "All" | BannerStatus;
export type CouponTab = "All" | CouponStatus;

export const bannerTabCounts: Record<BannerTab, number> = {
  All: 24,
  Active: 12,
  Scheduled: 5,
  Expired: 7,
  Draft: 0,
};

export const couponTabCounts: Record<CouponTab, number> = {
  All: 36,
  Active: 14,
  Scheduled: 4,
  Expired: 8,
  Disabled: 2,
};