import {
  supportTickets,
  type SupportTicketSummary,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from "@/lib/support-tickets-data";

export type ConversationItem =
  | {
      kind: "message";
      id: string;
      authorName: string;
      authorInitials: string;
      role: "Customer" | "Support Agent";
      time: string;
      body: string;
      attachment?: { name: string; meta: string };
    }
  | {
      kind: "internal-note";
      id: string;
      authorName: string;
      authorInitials: string;
      time: string;
      body: string;
    }
  | {
      kind: "system";
      id: string;
      body: string;
    };

export type TicketActivityEvent = {
  title: string;
  actor: string;
  time: string;
};

export type TicketDetail = {
  ticket: SupportTicketSummary;
  createdLabel: string;
  lastUpdated: string;
  messageCount: number;
  firstMessageDate: string;
  lastResponseTime: string;
  conversation: ConversationItem[];
  activity: TicketActivityEvent[];
  requester: {
    name: string;
    initials: string;
    customerId: string;
    phone: string;
    email: string;
    location: string;
    accountStatus: "Active" | "Inactive" | "Suspended";
    registered: string;
  };
  relatedBooking: {
    id: string;
    listing: string;
    date: string;
    time: string;
    amount: number;
    bookingStatus: string;
    paymentStatus: string;
  } | null;
  relatedPayment: {
    status: string;
    txnId: string;
    razorpayPaymentId: string;
    razorpayOrderId: string;
    amount: number;
    method: string;
  } | null;
};

export const supportAgents = [
  "Support Team",
  "Ananya Rao",
  "Sportivad Admin",
  "Unassigned",
] as const;

export const cannedResponses = [
  "Payment verified & confirmation resent",
  "Request UPI Reference / Transaction ID",
  "Escalating to venue partner",
] as const;

const tkt10482Detail: TicketDetail = {
  ticket: supportTickets[0]!,
  createdLabel: "Created: 22 December 2026, 10:24 AM",
  lastUpdated: "22 Dec 2026, 11:05 AM",
  messageCount: 4,
  firstMessageDate: "22 Dec 2026",
  lastResponseTime: "11:05 AM",
  conversation: [
    {
      kind: "message",
      id: "m1",
      authorName: "Rahul Menon",
      authorInitials: "RM",
      role: "Customer",
      time: "22 December 2026, 10:24 AM",
      body: "Hi, I completed my booking and the payment was successful, but I haven't received my booking confirmation. The amount was deducted from my account. Could you please check?",
    },
    {
      kind: "system",
      id: "s1",
      body: "Ticket assigned to Support Team · Priority set to High · 22 Dec 2026, 10:26 AM",
    },
    {
      kind: "message",
      id: "m2",
      authorName: "Support Team",
      authorInitials: "ST",
      role: "Support Agent",
      time: "22 December 2026, 10:40 AM",
      body: "Hello Rahul, thank you for contacting Sportivad Support. We are checking your booking and payment details. Please allow us a few minutes to investigate.",
    },
    {
      kind: "message",
      id: "m3",
      authorName: "Rahul Menon",
      authorInitials: "RM",
      role: "Customer",
      time: "22 December 2026, 10:48 AM",
      body: "Thank you. Here is my transaction screenshot.",
      attachment: {
        name: "razorpay_payment_screenshot.png",
        meta: "PNG Image · 384 KB",
      },
    },
    {
      kind: "internal-note",
      id: "n1",
      authorName: "Support Team",
      authorInitials: "ST",
      time: "22 December 2026, 10:55 AM",
      body: "Payment transaction needs verification against the Razorpay payment record.",
    },
    {
      kind: "message",
      id: "m4",
      authorName: "Support Team",
      authorInitials: "ST",
      role: "Support Agent",
      time: "22 December 2026, 11:05 AM",
      body: "We have received your screenshot and are reviewing the transaction. We will update you shortly.",
    },
  ],
  activity: [
    { title: "Support agent replied", actor: "Support Team", time: "22 Dec 2026, 11:05 AM" },
    {
      title: "Support agent added an internal note",
      actor: "Support Team",
      time: "22 Dec 2026, 10:55 AM",
    },
    {
      title: "Customer uploaded an attachment",
      actor: "Rahul Menon",
      time: "22 Dec 2026, 10:48 AM",
    },
    { title: "Support agent replied", actor: "Support Team", time: "22 Dec 2026, 10:40 AM" },
    { title: "Priority changed to High", actor: "System", time: "22 Dec 2026, 10:26 AM" },
    { title: "Ticket assigned to Support Team", actor: "System", time: "22 Dec 2026, 10:25 AM" },
    { title: "Ticket created", actor: "Rahul Menon", time: "22 Dec 2026, 10:24 AM" },
  ],
  requester: {
    name: "Rahul Menon",
    initials: "RM",
    customerId: "CUS-10284",
    phone: "+91 98765 43210",
    email: "rahul.menon@example.com",
    location: "Kozhikode, Kerala",
    accountStatus: "Active",
    registered: "14 Mar 2025",
  },
  relatedBooking: {
    id: "BK-10482",
    listing: "Calicut Sports Arena",
    date: "24 Dec 2026",
    time: "07:00 PM – 08:00 PM",
    amount: 2000,
    bookingStatus: "Pending Confirmation",
    paymentStatus: "Paid",
  },
  relatedPayment: {
    status: "Captured",
    txnId: "TXN-90214",
    razorpayPaymentId: "pay_P9xK4m2L8vQ1zR",
    razorpayOrderId: "order_P9xJy7N3wT5mB2",
    amount: 2000,
    method: "UPI (Google Pay)",
  },
};

function buildDetailFromSummary(summary: SupportTicketSummary): TicketDetail {
  return {
    ticket: summary,
    createdLabel: `Created: ${summary.createdAt}`,
    lastUpdated: summary.createdAt,
    messageCount: 1,
    firstMessageDate: summary.createdAt.split(",")[0] ?? summary.createdAt,
    lastResponseTime: "—",
    conversation: [
      {
        kind: "message",
        id: "m1",
        authorName: summary.requesterName,
        authorInitials: summary.requesterName
          .split(" ")
          .map((p) => p[0])
          .join("")
          .slice(0, 2),
        role: "Customer",
        time: summary.createdAt,
        body: `Support request regarding: ${summary.subject}`,
      },
    ],
    activity: [
      { title: "Ticket created", actor: summary.requesterName, time: summary.createdAt },
    ],
    requester: {
      name: summary.requesterName,
      initials: summary.requesterName
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2),
      customerId: summary.customerId,
      phone: "+91 98000 00000",
      email: "customer@example.com",
      location: "Kerala",
      accountStatus: "Active",
      registered: "01 Jan 2025",
    },
    relatedBooking: null,
    relatedPayment: null,
  };
}

export function getTicketDetail(ticketId: string): TicketDetail | null {
  if (ticketId === "TKT-10482") return tkt10482Detail;
  const summary = supportTickets.find((t) => t.id === ticketId);
  if (!summary) return null;
  return buildDetailFromSummary(summary);
}

export function getAllTicketIds(): string[] {
  return supportTickets.map((t) => t.id);
}

export type { TicketStatus, TicketPriority, TicketCategory };