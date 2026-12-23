export type PaymentTxnStatus = "Successful" | "Pending" | "Failed";

export type PaymentTxn = {
  txnId: string;
  bookingId: string;
  customer: string;
  customerEmail: string;
  partner: string;
  listing: string;
  amount: number;
  fee: number;
  partnerAmount: number;
  method: "UPI" | "Card" | "Net Banking";
  date: string;
  timestamp: string;
  status: PaymentTxnStatus;
  rzpPayment: string;
  rzpOrder: string;
};

export type PartnerPaymentRow = {
  partner: string;
  partnerId: string;
  city: string;
  bookings: number;
  gross: number;
  commission: number;
  net: number;
  status: "Paid" | "Pending";
  lastPayment: string;
  reference: string;
};

export const paymentKpis = {
  platformEarnings: { value: "₹8,45,680", footnote: "+12.8% vs last mo." },
  transactionVolume: { value: "₹32,75,400", footnote: "+9.4% vs last mo." },
  platformCommission: { value: "₹81,885", footnote: "2.5% commission rate" },
  partnerEarnings: { value: "₹31,93,515", footnote: "Total partner share" },
  paymentsReceived: { value: "1,284", footnote: "Successful txns" },
  pendingPartnerPay: { value: "₹1,24,500", footnote: "42 payments pending" },
};

export const revenueBreakdown = {
  totalVolume: "₹32,75,400",
  partnerEarnings: "₹31,93,515",
  platformCommission: "₹81,885",
  partnerSharePct: 97.5,
  feePct: 2.5,
};

export const paymentTransactions: PaymentTxn[] = [
  {
    txnId: "TXN-2026-00124",
    bookingId: "BK-10482",
    customer: "Rahul Menon",
    customerEmail: "rahul.menon@gmail.com",
    partner: "Calicut Sports Arena",
    listing: "Calicut Sports Arena – Turf A",
    amount: 2000,
    fee: 50,
    partnerAmount: 1950,
    method: "UPI",
    date: "22 Dec 2026",
    timestamp: "22 Dec 2026, 04:18 PM IST",
    status: "Successful",
    rzpPayment: "pay_P9kL2mN4vQ88",
    rzpOrder: "order_P9kL1xB7wZ12",
  },
  {
    txnId: "TXN-2026-00125",
    bookingId: "BK-10483",
    customer: "Arjun Nair",
    customerEmail: "arjun.nair@outlook.com",
    partner: "Kochi Football Turf",
    listing: "Kochi Football Turf – 7v7 Pitch",
    amount: 1500,
    fee: 37.5,
    partnerAmount: 1462.5,
    method: "Card",
    date: "22 Dec 2026",
    timestamp: "22 Dec 2026, 02:45 PM IST",
    status: "Successful",
    rzpPayment: "pay_P9jH8cR3mN21",
    rzpOrder: "order_P9jH7qP2kL09",
  },
  {
    txnId: "TXN-2026-00126",
    bookingId: "BK-10484",
    customer: "Nikhil Das",
    customerEmail: "nikhil.das@gmail.com",
    partner: "Malabar Badminton Club",
    listing: "Malabar Badminton Club – Court 3",
    amount: 800,
    fee: 20,
    partnerAmount: 780,
    method: "UPI",
    date: "22 Dec 2026",
    timestamp: "22 Dec 2026, 01:10 PM IST",
    status: "Pending",
    rzpPayment: "pay_P9iG4tW1vM55",
    rzpOrder: "order_P9iG3zK9nR44",
  },
  {
    txnId: "TXN-2026-00127",
    bookingId: "BK-10485",
    customer: "Vishnu Raj",
    customerEmail: "vishnu.raj@yahoo.in",
    partner: "Wayanad Adventure Park",
    listing: "Wayanad Adventure Park – Zip & Trek",
    amount: 3500,
    fee: 87.5,
    partnerAmount: 3412.5,
    method: "Net Banking",
    date: "21 Dec 2026",
    timestamp: "21 Dec 2026, 06:32 PM IST",
    status: "Failed",
    rzpPayment: "pay_P8zF2nQ5kP77",
    rzpOrder: "order_P8zF1mL8wX30",
  },
  {
    txnId: "TXN-2026-00128",
    bookingId: "BK-10486",
    customer: "Anjali S",
    customerEmail: "anjali.s@gmail.com",
    partner: "Smash Arena",
    listing: "Smash Arena – Badminton Courts",
    amount: 1200,
    fee: 30,
    partnerAmount: 1170,
    method: "UPI",
    date: "21 Dec 2026",
    timestamp: "21 Dec 2026, 11:42 AM IST",
    status: "Successful",
    rzpPayment: "pay_P8yA3mK9nR11",
    rzpOrder: "order_P8yA2xL7wZ88",
  },
  {
    txnId: "TXN-2026-00129",
    bookingId: "BK-10487",
    customer: "Karthik Rao",
    customerEmail: "karthik.rao@gmail.com",
    partner: "City Sports Hub",
    listing: "City Sports Hub – Padel Court 1",
    amount: 1600,
    fee: 40,
    partnerAmount: 1560,
    method: "Card",
    date: "21 Dec 2026",
    timestamp: "21 Dec 2026, 09:05 AM IST",
    status: "Successful",
    rzpPayment: "pay_P8xB6rN1mV90",
    rzpOrder: "order_P8xB5cK7tW04",
  },
];

export const partnerPayments: PartnerPaymentRow[] = [
  {
    partner: "Calicut Sports Arena",
    partnerId: "PT-001302",
    city: "Kozhikode",
    bookings: 342,
    gross: 684000,
    commission: 17100,
    net: 666900,
    status: "Paid",
    lastPayment: "20 Dec 2026",
    reference: "PAYOUT-2026-8841",
  },
  {
    partner: "Kochi Football Turf",
    partnerId: "PT-001245",
    city: "Kochi",
    bookings: 298,
    gross: 521500,
    commission: 13037.5,
    net: 508462.5,
    status: "Paid",
    lastPayment: "20 Dec 2026",
    reference: "PAYOUT-2026-8842",
  },
  {
    partner: "Malabar Badminton Club",
    partnerId: "PT-001190",
    city: "Kozhikode",
    bookings: 184,
    gross: 248000,
    commission: 6200,
    net: 241800,
    status: "Pending",
    lastPayment: "13 Dec 2026",
    reference: "PAYOUT-2026-8910",
  },
  {
    partner: "Wayanad Adventure Park",
    partnerId: "PT-001155",
    city: "Wayanad",
    bookings: 126,
    gross: 441000,
    commission: 11025,
    net: 429975,
    status: "Pending",
    lastPayment: "13 Dec 2026",
    reference: "PAYOUT-2026-8911",
  },
  {
    partner: "Smash Arena",
    partnerId: "PT-001284",
    city: "Kozhikode",
    bookings: 334,
    gross: 485600,
    commission: 12140,
    net: 473460,
    status: "Paid",
    lastPayment: "20 Dec 2026",
    reference: "PAYOUT-2026-8845",
  },
];

export const transactionListTotal = 1284;

export function formatPaymentAmount(amount: number) {
  const hasDecimals = amount % 1 !== 0;
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}