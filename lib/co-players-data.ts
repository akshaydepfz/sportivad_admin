export type MatchStatus =
  | "Open"
  | "Full"
  | "Upcoming"
  | "Completed"
  | "Cancelled"
  | "Reported";

export type CoPlayerMatch = {
  id: string;
  title: string;
  creator: string;
  sport: string;
  venue: string;
  city: string;
  date: string;
  time: string;
  joined: number;
  capacity: number;
  status: MatchStatus;
  reports: number;
};

export type ReportedMatch = {
  id: string;
  title: string;
  reporter: string;
  reason: string;
  date: string;
  count: number;
  reviewStatus: string;
};

export const coPlayerStats = {
  total: { value: "3,842", footnote: "Lifetime matches" },
  active: { value: "286", footnote: "Open for players" },
  participants: { value: "12,480", footnote: "Across all matches" },
  completed: { value: "2,940", footnote: "Successfully played" },
  upcoming: { value: "412", footnote: "Scheduled matches" },
  reported: { value: "8", footnote: "Needs attention" },
};

export const matchListTotal = 3842;

export type MatchTab = "all" | MatchStatus;

export const matchTabLabels: { id: MatchTab; label: string }[] = [
  { id: "all", label: "All Matches" },
  { id: "Open", label: "Open Matches" },
  { id: "Full", label: "Full Matches" },
  { id: "Upcoming", label: "Upcoming" },
  { id: "Completed", label: "Completed" },
  { id: "Cancelled", label: "Cancelled" },
  { id: "Reported", label: "Reported" },
];

export const coPlayerMatches: CoPlayerMatch[] = [
  {
    id: "CPM-10482",
    title: "Weekend Football",
    creator: "Rahul Menon",
    sport: "Football",
    venue: "Calicut Sports Arena",
    city: "Kozhikode",
    date: "26 Dec 2026",
    time: "06:30 PM",
    joined: 8,
    capacity: 10,
    status: "Open",
    reports: 0,
  },
  {
    id: "CPM-10483",
    title: "Badminton Doubles",
    creator: "Arjun Nair",
    sport: "Badminton",
    venue: "Kochi Shuttle Hub",
    city: "Kochi",
    date: "25 Dec 2026",
    time: "07:00 AM",
    joined: 4,
    capacity: 4,
    status: "Full",
    reports: 0,
  },
  {
    id: "CPM-10484",
    title: "Evening Cricket",
    creator: "Nikhil Das",
    sport: "Cricket",
    venue: "Malappuram Turf",
    city: "Malappuram",
    date: "27 Dec 2026",
    time: "05:30 PM",
    joined: 12,
    capacity: 14,
    status: "Open",
    reports: 0,
  },
  {
    id: "CPM-10485",
    title: "Morning Basketball",
    creator: "Vishnu Raj",
    sport: "Basketball",
    venue: "Koramangala Court",
    city: "Bengaluru",
    date: "22 Dec 2026",
    time: "06:30 AM",
    joined: 10,
    capacity: 10,
    status: "Completed",
    reports: 0,
  },
  {
    id: "CPM-10486",
    title: "Sunday Tennis",
    creator: "Adithya K",
    sport: "Tennis",
    venue: "Kannur Club Court",
    city: "Kannur",
    date: "20 Dec 2026",
    time: "08:00 AM",
    joined: 2,
    capacity: 4,
    status: "Cancelled",
    reports: 0,
  },
  {
    id: "CPM-10487",
    title: "Midnight Futsal",
    creator: "Roshan V",
    sport: "Football",
    venue: "Kochi Arena",
    city: "Kochi",
    date: "28 Dec 2026",
    time: "11:00 PM",
    joined: 6,
    capacity: 10,
    status: "Reported",
    reports: 2,
  },
];

export const reportedMatchQueue: ReportedMatch[] = [
  {
    id: "CPM-10487",
    title: "Midnight Futsal",
    reporter: "Karthik S",
    reason: "Misleading location",
    date: "22 Dec 2026",
    count: 2,
    reviewStatus: "Pending Review",
  },
  {
    id: "CPM-10479",
    title: "Open Cricket Trials",
    reporter: "Sandeep R",
    reason: "Spam",
    date: "21 Dec 2026",
    count: 3,
    reviewStatus: "Pending Review",
  },
];

export const hideMatchReasons = [
  "Inappropriate content",
  "Misleading location or venue details",
  "Spam or duplicate listing",
  "Fake match",
] as const;

export const matchSports = [
  "Football",
  "Badminton",
  "Cricket",
  "Basketball",
  "Tennis",
] as const;

export const matchCities = [
  "Kozhikode",
  "Kochi",
  "Malappuram",
  "Bengaluru",
  "Kannur",
] as const;