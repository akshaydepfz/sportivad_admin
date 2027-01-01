export type NotificationChannel = "Push" | "Email" | "SMS";

export type NotificationStatus = "Scheduled" | "Sent" | "Sending" | "Failed" | "Draft";

export type NotificationAudience =
  | "All Customers"
  | "All Partners"
  | "Kozhikode Customers"
  | "Inactive Customers"
  | "Booking Reminder Segment";

export type NotificationCampaign = {
  id: string;
  title: string;
  audience: NotificationAudience;
  channels: NotificationChannel[];
  status: NotificationStatus;
  scheduledAt: string;
  sentAt: string;
  delivered: number;
  opened: number;
  failed: number;
  createdBy: string;
};

export const notificationStats = {
  sentToday: { value: "12,480", footnote: "Across push, email & SMS" },
  scheduled: { value: "3", footnote: "Queued campaigns" },
  failed24h: { value: "42", footnote: "Delivery failures" },
  avgOpenRate: { value: "38.2%", footnote: "Push last 7 days" },
  activeSegments: { value: "8", footnote: "Saved audiences" },
  templates: { value: "24", footnote: "Reusable templates" },
};

export const notificationListTotal = 186;

export type NotificationTab = "All" | NotificationStatus;

export const notificationTabCounts: Record<NotificationTab, number> = {
  All: 186,
  Scheduled: 3,
  Sent: 168,
  Sending: 1,
  Failed: 6,
  Draft: 8,
};

export const notificationCampaigns: NotificationCampaign[] = [
  {
    id: "NTF-2026-0842",
    title: "Weekend turf offers — Kozhikode",
    audience: "Kozhikode Customers",
    channels: ["Push", "Email"],
    status: "Scheduled",
    scheduledAt: "27 Dec 2026, 10:00 AM",
    sentAt: "—",
    delivered: 0,
    opened: 0,
    failed: 0,
    createdBy: "Ananya Rao",
  },
  {
    id: "NTF-2026-0841",
    title: "Booking reminder — slot in 2 hours",
    audience: "Booking Reminder Segment",
    channels: ["Push", "SMS"],
    status: "Sending",
    scheduledAt: "22 Dec 2026, 07:00 AM",
    sentAt: "22 Dec 2026, 07:01 AM",
    delivered: 842,
    opened: 0,
    failed: 3,
    createdBy: "System",
  },
  {
    id: "NTF-2026-0840",
    title: "December payout statement ready",
    audience: "All Partners",
    channels: ["Email"],
    status: "Sent",
    scheduledAt: "20 Dec 2026, 06:00 PM",
    sentAt: "20 Dec 2026, 06:02 PM",
    delivered: 38,
    opened: 31,
    failed: 0,
    createdBy: "Sportivad Admin",
  },
  {
    id: "NTF-2026-0839",
    title: "Co-Player match filled — join waitlist",
    audience: "All Customers",
    channels: ["Push"],
    status: "Sent",
    scheduledAt: "19 Dec 2026, 05:30 PM",
    sentAt: "19 Dec 2026, 05:31 PM",
    delivered: 4820,
    opened: 1924,
    failed: 12,
    createdBy: "System",
  },
  {
    id: "NTF-2026-0838",
    title: "Re-engage inactive users — WELCOME100",
    audience: "Inactive Customers",
    channels: ["Push", "Email", "SMS"],
    status: "Failed",
    scheduledAt: "18 Dec 2026, 11:00 AM",
    sentAt: "18 Dec 2026, 11:00 AM",
    delivered: 1204,
    opened: 412,
    failed: 89,
    createdBy: "Ananya Rao",
  },
  {
    id: "NTF-2026-0837",
    title: "New year listing checklist (draft)",
    audience: "All Partners",
    channels: ["Email"],
    status: "Draft",
    scheduledAt: "—",
    sentAt: "—",
    delivered: 0,
    opened: 0,
    failed: 0,
    createdBy: "Sportivad Admin",
  },
];

export const notificationChannels = [
  { id: "push", label: "Push Notifications", detail: "Firebase Cloud Messaging · Connected", on: true },
  { id: "email", label: "Email Notifications", detail: "AWS SES · Configured", on: true },
  { id: "sms", label: "SMS Notifications", detail: "MSG91 · Configured", on: true },
] as const;

export function formatDeliveryRate(delivered: number, opened: number) {
  if (delivered === 0) return "—";
  const pct = Math.round((opened / delivered) * 1000) / 10;
  return `${pct}%`;
}