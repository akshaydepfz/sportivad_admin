export type TicketStatus =
  | "Open"
  | "In Progress"
  | "Waiting for Response"
  | "Resolved"
  | "Closed";

export type TicketPriority = "Urgent" | "High" | "Medium" | "Low";

export type TicketCategory =
  | "Booking Issue"
  | "Payment Issue"
  | "Refund Request"
  | "Account Issue"
  | "Listing Issue"
  | "Technical Issue"
  | "Other";

export type TicketCategoryFilter =
  | "Booking Issue"
  | "Payment Issue"
  | "Account Issue"
  | "Listing Issue"
  | "Technical Issue";

export type UserType = "Customer" | "Partner";

export type SupportTicketSummary = {
  id: string;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  requesterName: string;
  customerId: string;
  userType: UserType;
  createdAt: string;
  lastUpdated: string;
  assignedAgent: string;
};

export const supportStats = {
  total: { value: "1,284", footnote: "All support requests" },
  open: { value: "86", footnote: "Awaiting resolution" },
  inProgress: { value: "42", footnote: "Currently handled" },
  waiting: { value: "28", footnote: "Awaiting response" },
  resolvedToday: { value: "34", footnote: "Successfully resolved" },
  avgResolution: { value: "4.2 hrs", footnote: "Average handling time" },
};

export const supportListTotal = 1284;

export type SupportTab = "All" | TicketStatus;

export const supportTabCounts: Record<SupportTab, number> = {
  All: 1284,
  Open: 86,
  "In Progress": 42,
  "Waiting for Response": 28,
  Resolved: 890,
  Closed: 238,
};

export const supportTickets: SupportTicketSummary[] = [
  {
    id: "TKT-10482",
    subject: "Booking confirmation missing",
    status: "Open",
    priority: "High",
    category: "Booking Issue",
    requesterName: "Rahul Menon",
    customerId: "CUS-10284",
    userType: "Customer",
    createdAt: "22 Dec 2026, 10:24 AM",
    lastUpdated: "12 mins ago",
    assignedAgent: "Ananya Rao",
  },
  {
    id: "TKT-10483",
    subject: "Unable to update venue",
    status: "In Progress",
    priority: "Medium",
    category: "Listing Issue",
    requesterName: "Arjun Nair",
    customerId: "PT-001210",
    userType: "Partner",
    createdAt: "22 Dec 2026, 09:45 AM",
    lastUpdated: "38 mins ago",
    assignedAgent: "Sportivad Admin",
  },
  {
    id: "TKT-10484",
    subject: "Payment not reflecting",
    status: "Open",
    priority: "Urgent",
    category: "Payment Issue",
    requesterName: "Nikhil Das",
    customerId: "CUS-10286",
    userType: "Customer",
    createdAt: "22 Dec 2026, 09:12 AM",
    lastUpdated: "1 hr ago",
    assignedAgent: "Unassigned",
  },
  {
    id: "TKT-10485",
    subject: "Account verification issue",
    status: "Waiting for Response",
    priority: "Medium",
    category: "Account Issue",
    requesterName: "Vishnu Raj",
    customerId: "PT-001240",
    userType: "Partner",
    createdAt: "22 Dec 2026, 07:30 AM",
    lastUpdated: "3 hrs ago",
    assignedAgent: "Ananya Rao",
  },
  {
    id: "TKT-10486",
    subject: "App login problem",
    status: "Resolved",
    priority: "Low",
    category: "Technical Issue",
    requesterName: "Adithya K",
    customerId: "CUS-10288",
    userType: "Customer",
    createdAt: "21 Dec 2026, 06:15 PM",
    lastUpdated: "5 hrs ago",
    assignedAgent: "Sportivad Admin",
  },
];

export function categoryTableLabel(category: TicketCategory): string {
  switch (category) {
    case "Booking Issue":
      return "Booking";
    case "Payment Issue":
    case "Refund Request":
      return "Payment";
    case "Account Issue":
      return "Account";
    case "Listing Issue":
      return "Listing";
    case "Technical Issue":
      return "Technical";
    default:
      return "Other";
  }
}

export function statusTableLabel(status: TicketStatus): string {
  if (status === "Waiting for Response") return "Waiting";
  return status;
}