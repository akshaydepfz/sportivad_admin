export type SettlementStatus = "Completed" | "Processing" | "Scheduled" | "Failed";

export type PartnerSettlementStatus = "Ready" | "On Hold" | "Paid";

export type SettlementBatch = {
  batchId: string;
  period: string;
  partnerCount: number;
  grossAmount: number;
  commission: number;
  netPayout: number;
  status: SettlementStatus;
  processedDate: string;
  reference: string;
  bankRef: string;
};

export type PartnerSettlementRow = {
  partner: string;
  partnerId: string;
  city: string;
  bookingsInPeriod: number;
  grossAmount: number;
  commission: number;
  netDue: number;
  status: PartnerSettlementStatus;
  bankAccount: string;
  scheduledDate: string;
  holdReason?: string;
};

export const settlementKpis = {
  settledThisMonth: { value: "₹28,42,600", footnote: "18 batches completed" },
  pendingPayout: { value: "₹1,24,500", footnote: "6 partners awaiting transfer" },
  nextCycle: { value: "27 Dec 2026", footnote: "Bi-weekly settlement run" },
  partnersPaid: { value: "38", footnote: "This cycle" },
  onHold: { value: "₹42,800", footnote: "2 partners on hold" },
  commissionRetained: { value: "₹71,065", footnote: "2.5% on settled volume" },
};

export const settlementBatches: SettlementBatch[] = [
  {
    batchId: "STL-2026-1215",
    period: "1–15 Dec 2026",
    partnerCount: 22,
    grossAmount: 1245800,
    commission: 31145,
    netPayout: 1214655,
    status: "Completed",
    processedDate: "16 Dec 2026",
    reference: "PAYOUT-2026-8841",
    bankRef: "UTR982314567890",
  },
  {
    batchId: "STL-2026-1130",
    period: "16–30 Nov 2026",
    partnerCount: 20,
    grossAmount: 1092400,
    commission: 27310,
    netPayout: 1065090,
    status: "Completed",
    processedDate: "1 Dec 2026",
    reference: "PAYOUT-2026-8702",
    bankRef: "UTR981902334455",
  },
  {
    batchId: "STL-2026-1227",
    period: "16–26 Dec 2026",
    partnerCount: 24,
    grossAmount: 892400,
    commission: 22310,
    netPayout: 870090,
    status: "Processing",
    processedDate: "—",
    reference: "PAYOUT-2026-8915",
    bankRef: "—",
  },
  {
    batchId: "STL-2026-1228",
    period: "27 Dec–10 Jan 2027",
    partnerCount: 24,
    grossAmount: 0,
    commission: 0,
    netPayout: 0,
    status: "Scheduled",
    processedDate: "27 Dec 2026",
    reference: "—",
    bankRef: "—",
  },
  {
    batchId: "STL-2026-1101",
    period: "16–31 Oct 2026",
    partnerCount: 3,
    grossAmount: 18600,
    commission: 465,
    netPayout: 18135,
    status: "Failed",
    processedDate: "2 Nov 2026",
    reference: "PAYOUT-2026-8520",
    bankRef: "—",
  },
];

export const partnerSettlements: PartnerSettlementRow[] = [
  {
    partner: "Malabar Badminton Club",
    partnerId: "PT-001190",
    city: "Kozhikode",
    bookingsInPeriod: 28,
    grossAmount: 38400,
    commission: 960,
    netDue: 37440,
    status: "Ready",
    bankAccount: "HDFC ····4821",
    scheduledDate: "27 Dec 2026",
  },
  {
    partner: "Wayanad Adventure Park",
    partnerId: "PT-001155",
    city: "Wayanad",
    bookingsInPeriod: 19,
    grossAmount: 67200,
    commission: 1680,
    netDue: 65520,
    status: "Ready",
    bankAccount: "ICICI ····9034",
    scheduledDate: "27 Dec 2026",
  },
  {
    partner: "Thrissur Padel House",
    partnerId: "PT-001412",
    city: "Thrissur",
    bookingsInPeriod: 12,
    grossAmount: 19200,
    commission: 480,
    netDue: 18720,
    status: "On Hold",
    bankAccount: "SBI ····7712",
    scheduledDate: "—",
    holdReason: "KYC document expired",
  },
  {
    partner: "City Sports Hub",
    partnerId: "PT-001398",
    city: "Kochi",
    bookingsInPeriod: 0,
    grossAmount: 0,
    commission: 0,
    netDue: 0,
    status: "Paid",
    bankAccount: "Axis ····2209",
    scheduledDate: "20 Dec 2026",
  },
  {
    partner: "Calicut Sports Arena",
    partnerId: "PT-001302",
    city: "Kozhikode",
    bookingsInPeriod: 0,
    grossAmount: 0,
    commission: 0,
    netDue: 0,
    status: "Paid",
    bankAccount: "HDFC ····1188",
    scheduledDate: "20 Dec 2026",
  },
  {
    partner: "Kochi Football Turf",
    partnerId: "PT-001245",
    city: "Kochi",
    bookingsInPeriod: 0,
    grossAmount: 0,
    commission: 0,
    netDue: 0,
    status: "Paid",
    bankAccount: "Federal ····5560",
    scheduledDate: "20 Dec 2026",
  },
];

export const settlementListTotal = 86;

export { formatPaymentAmount as formatSettlementAmount } from "@/lib/payments-data";