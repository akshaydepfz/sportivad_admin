export type CustomerStatus = "Active" | "Inactive" | "Suspended";

export type Customer = {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  city: string;
  bookings: number;
  spent: number;
  regDate: string;
  regPeriod: string;
  lastActive: string;
  status: CustomerStatus;
};

export const customerStats = {
  total: { value: "18,420", footnote: "+12.5% this month" },
  active: { value: "14,820", footnote: "Active accounts" },
  newThisMonth: { value: "1,284", footnote: "+8.2% vs last month" },
  withBookings: { value: "9,640", footnote: "52.3% of total customers" },
};

export type CustomerTab = "All" | CustomerStatus;

export const customerTabCounts: Record<CustomerTab, number> = {
  All: 18420,
  Active: 14820,
  Inactive: 2316,
  Suspended: 1284,
};

export const customers: Customer[] = [
  {
    id: "CUS-10284",
    name: "Rahul Menon",
    initials: "RM",
    phone: "+91 98470 21456",
    email: "rahul.menon@gmail.com",
    city: "Kozhikode",
    bookings: 24,
    spent: 18450,
    regDate: "14 Mar 2025",
    regPeriod: "2025-q1",
    lastActive: "22 Dec 2026",
    status: "Active",
  },
  {
    id: "CUS-10285",
    name: "Arjun Nair",
    initials: "AN",
    phone: "+91 94471 88320",
    email: "arjun.nair@outlook.com",
    city: "Kochi",
    bookings: 18,
    spent: 12800,
    regDate: "02 May 2025",
    regPeriod: "2025-q2",
    lastActive: "21 Dec 2026",
    status: "Active",
  },
  {
    id: "CUS-10286",
    name: "Nikhil Das",
    initials: "ND",
    phone: "+91 99012 54719",
    email: "nikhil.das@gmail.com",
    city: "Bengaluru",
    bookings: 3,
    spent: 2400,
    regDate: "19 Nov 2025",
    regPeriod: "2025-h2",
    lastActive: "18 Dec 2026",
    status: "Active",
  },
  {
    id: "CUS-10287",
    name: "Vishnu Raj",
    initials: "VR",
    phone: "+91 98952 33104",
    email: "vishnu.raj@yahoo.in",
    city: "Thrissur",
    bookings: 0,
    spent: 0,
    regDate: "08 Aug 2025",
    regPeriod: "2025-h2",
    lastActive: "11 Sep 2025",
    status: "Inactive",
  },
  {
    id: "CUS-10288",
    name: "Adithya Krishnan",
    initials: "AK",
    phone: "+91 97450 61298",
    email: "adithya.k@gmail.com",
    city: "Malappuram",
    bookings: 12,
    spent: 9600,
    regDate: "27 Jan 2025",
    regPeriod: "2025-q1",
    lastActive: "20 Dec 2026",
    status: "Active",
  },
  {
    id: "CUS-10289",
    name: "Mohammed Ashiq",
    initials: "MA",
    phone: "+91 96331 74082",
    email: "m.ashiq@gmail.com",
    city: "Kannur",
    bookings: 8,
    spent: 6250,
    regDate: "11 Jun 2025",
    regPeriod: "2025-q2",
    lastActive: "04 Nov 2026",
    status: "Suspended",
  },
];

export const customerListTotal = 18420;

export function formatCustomerSpend(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function getAllCustomerIds(): string[] {
  return customers.map((c) => c.id);
}