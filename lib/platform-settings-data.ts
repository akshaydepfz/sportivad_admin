export type SettingsSectionId =
  | "general"
  | "commission"
  | "maintenance"
  | "booking"
  | "payment"
  | "app"
  | "notifications"
  | "security";

export const settingsNav: {
  id: SettingsSectionId;
  label: string;
  hint?: string;
}[] = [
  { id: "general", label: "General Settings" },
  { id: "commission", label: "Platform Fees", hint: "2.5%" },
  { id: "maintenance", label: "Maintenance Mode", hint: "OFF" },
  { id: "booking", label: "Booking Configuration" },
  { id: "payment", label: "Payment Configuration" },
  { id: "app", label: "App Configuration" },
  { id: "notifications", label: "Notifications" },
  { id: "security", label: "Security & Access" },
];

export const platformMeta = {
  environment: "Production",
  lastUpdated: "22 Dec 2026, 09:45 AM",
  updatedBy: "Sportivad Admin",
};

export const generalDefaults = {
  platformName: "Sportivad",
  tagline: "Book sports venues, events & adventures",
  supportEmail: "support@sportivad.com",
  supportPhone: "+91 80 4712 8900",
  websiteUrl: "https://www.sportivad.com",
  defaultCountry: "India",
  defaultCurrency: "INR — Indian Rupee",
  currencySymbol: "₹",
  timeZone: "Asia/Kolkata (IST, UTC+05:30)",
  dateFormat: "DD MMM YYYY",
  timeFormat: "12-hour",
  language: "English (India)",
};

export const commissionDefaults = {
  rate: 2.5,
  commissionType: "percentage",
  listingScope: "all",
  effectiveFrom: "2026-12-25",
  sampleBookingAmount: 2000,
};

export const commissionHistory = [
  {
    previous: "2.0%",
    newRate: "2.5%",
    changedBy: "Sportivad Admin",
    effective: "01 Oct 2026",
    updatedAt: "28 Sep 2026, 04:15 PM",
  },
  {
    previous: "1.5%",
    newRate: "2.0%",
    changedBy: "Ananya Rao",
    effective: "01 Apr 2026",
    updatedAt: "29 Mar 2026, 11:20 AM",
  },
];

export const bookingDefaults = {
  minDuration: "60 minutes",
  maxAdvanceDays: 30,
  minAdvanceHours: 2,
  cancellationHours: 6,
  maxParticipants: 24,
  defaultSlotMins: 60,
  allowSameDay: true,
  allowInstant: true,
  allowMultipleSlots: true,
  guestCheckout: false,
};

export const paymentInfo = {
  provider: "Razorpay · Live",
  keyId: "rzp_live_••••••••8k2M",
  webhookStatus: "Active & Verified",
  lastPayment: "22 Dec 2026, 11:02 AM",
  currency: "INR (₹)",
  methods: ["UPI", "Cards", "Net Banking", "Wallets"],
};

export const featureFlags = [
  {
    id: "co-players",
    label: "Co-Players Feature",
    description: "Match creation & player invites",
    defaultOn: true,
  },
  {
    id: "wishlist",
    label: "Wishlist Feature",
    description: "Save favorite venues & events",
    defaultOn: true,
  },
  {
    id: "coupons",
    label: "Coupons Feature",
    description: "Promo codes & checkout discounts",
    defaultOn: true,
  },
  {
    id: "featured",
    label: "Featured Listings",
    description: "Promoted venues on home discovery",
    defaultOn: true,
  },
] as const;

export const notificationChannels = [
  { label: "Push Notifications", detail: "Firebase Cloud Messaging · Connected", on: true },
  { label: "Email Notifications", detail: "AWS SES · Configured", on: true },
  { label: "SMS Notifications", detail: "MSG91 · Configured", on: true },
];

export const securityDefaults = {
  sessionTimeout: "30 minutes",
  twoFactor: "Required for Super Admins",
  loginLimit: "5 attempts / 15 mins",
  adminSummary: "8 Total · 7 Active · 2 Super Admins",
};

export const configActivity = [
  {
    setting: "Booking Cancellation Window",
    previous: "4 hours",
    next: "6 hours",
    by: "Sportivad Admin",
    at: "22 Dec 2026, 09:45 AM",
  },
  {
    setting: "Platform Commission",
    previous: "2.0%",
    next: "2.5%",
    by: "Sportivad Admin",
    at: "28 Sep 2026, 04:15 PM",
  },
];

export const bookingStatuses = ["Upcoming", "Checked In", "Completed", "Cancelled"] as const;