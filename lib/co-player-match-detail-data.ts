import {
  coPlayerMatches,
  type CoPlayerMatch,
  type MatchStatus,
} from "@/lib/co-players-data";
import { THUMB_TREK } from "@/lib/listings-data";

export type MatchParticipant = {
  initials: string;
  name: string;
  customerId: string;
  phone: string;
  joinedDate: string;
  participation: "Confirmed" | "Waitlisted";
  accountStatus: "Active" | "Inactive" | "Suspended";
  role?: "Creator";
};

export type MatchActivityEvent = {
  title: string;
  actor: string;
  time: string;
};

export type AdminNote = {
  author: string;
  time: string;
  body: string;
};

export type CoPlayerMatchDetail = {
  match: CoPlayerMatch;
  displayTitle: string;
  visibility: "Public" | "Hidden";
  scheduleLabel: string;
  createdLabel: string;
  lastUpdated: string;
  daysUntilMatch: number;
  description: string;
  matchFormat: string;
  skillLevel: string;
  matchType: string;
  entryFee: string;
  minPlayers: number;
  durationMins: number;
  endTime: string;
  timeZone: string;
  address: string;
  state: string;
  coverImage: string;
  venueImage: string;
  creator: {
    name: string;
    customerId: string;
    phone: string;
    accountStatus: "Active" | "Inactive" | "Suspended";
    joinedSportivad: string;
    totalMatchesCreated: number;
  };
  fillPercent: number;
  participants: MatchParticipant[];
  activity: MatchActivityEvent[];
  reportsCount: number;
  adminNotes: AdminNote[];
};

const weekendFootballDetail: CoPlayerMatchDetail = {
  match: {
    id: "CPM-10482",
    title: "Weekend Football",
    creator: "Rahul Menon",
    sport: "Football",
    venue: "Calicut Sports Arena",
    city: "Kozhikode",
    date: "25 Dec 2026",
    time: "06:30 PM",
    joined: 8,
    capacity: 10,
    status: "Open",
    reports: 0,
  },
  displayTitle: "Weekend Football Match",
  visibility: "Public",
  scheduleLabel: "Match: 25 Dec 2026, 06:30 PM – 08:00 PM",
  createdLabel: "Created 22 December 2026",
  lastUpdated: "22 Dec 2026, 09:14 PM",
  daysUntilMatch: 2,
  description:
    "Friendly 5v5 evening turf match at Calicut Sports Arena. All skill levels welcome; turf shoes required.",
  matchFormat: "5v5 Turf",
  skillLevel: "Intermediate",
  matchType: "Casual / Friendly",
  entryFee: "₹200 / player",
  minPlayers: 6,
  durationMins: 90,
  endTime: "08:00 PM",
  timeZone: "IST (UTC+05:30)",
  address: "Mavoor Road, Near Kozhikode Medical College Junction, 673008",
  state: "Kerala",
  coverImage: THUMB_TREK,
  venueImage: THUMB_TREK,
  creator: {
    name: "Rahul Menon",
    customerId: "CUS-10284",
    phone: "+91 98765 43210",
    accountStatus: "Active",
    joinedSportivad: "14 Mar 2025",
    totalMatchesCreated: 4,
  },
  fillPercent: 80,
  participants: [
    {
      initials: "RM",
      name: "Rahul Menon",
      customerId: "CUS-10284",
      phone: "+91 98765 43210",
      joinedDate: "22 Dec 2026",
      participation: "Confirmed",
      accountStatus: "Active",
      role: "Creator",
    },
    {
      initials: "AN",
      name: "Arjun Nair",
      customerId: "CUS-10285",
      phone: "+91 98470 22190",
      joinedDate: "22 Dec 2026",
      participation: "Confirmed",
      accountStatus: "Active",
    },
    {
      initials: "ND",
      name: "Nikhil Das",
      customerId: "CUS-10286",
      phone: "+91 97450 88312",
      joinedDate: "22 Dec 2026",
      participation: "Confirmed",
      accountStatus: "Active",
    },
    {
      initials: "VR",
      name: "Vishnu Raj",
      customerId: "CUS-10287",
      phone: "+91 99460 55104",
      joinedDate: "22 Dec 2026",
      participation: "Confirmed",
      accountStatus: "Active",
    },
    {
      initials: "AK",
      name: "Adithya Krishnan",
      customerId: "CUS-10288",
      phone: "+91 94471 67231",
      joinedDate: "22 Dec 2026",
      participation: "Confirmed",
      accountStatus: "Active",
    },
    {
      initials: "MA",
      name: "Mohammed Ashiq",
      customerId: "CUS-10289",
      phone: "+91 98950 31845",
      joinedDate: "22 Dec 2026",
      participation: "Confirmed",
      accountStatus: "Active",
    },
    {
      initials: "KS",
      name: "Karthik S",
      customerId: "CUS-10290",
      phone: "+91 98470 44102",
      joinedDate: "22 Dec 2026",
      participation: "Confirmed",
      accountStatus: "Active",
    },
    {
      initials: "PM",
      name: "Priya Menon",
      customerId: "CUS-10291",
      phone: "+91 97451 22980",
      joinedDate: "22 Dec 2026",
      participation: "Confirmed",
      accountStatus: "Active",
    },
  ],
  activity: [
    {
      title: "Match details updated",
      actor: "Rahul Menon",
      time: "22 Dec 2026, 09:14 PM",
    },
    {
      title: "Player capacity updated to 10",
      actor: "Rahul Menon",
      time: "22 Dec 2026, 08:40 PM",
    },
    {
      title: "Vishnu Raj joined",
      actor: "CUS-10287",
      time: "22 Dec 2026, 07:55 PM",
    },
    {
      title: "Nikhil Das joined",
      actor: "CUS-10286",
      time: "22 Dec 2026, 07:32 PM",
    },
    {
      title: "Arjun Nair joined",
      actor: "CUS-10285",
      time: "22 Dec 2026, 07:15 PM",
    },
    {
      title: "Match published",
      actor: "Rahul Menon",
      time: "22 Dec 2026, 07:02 PM",
    },
    {
      title: "Match created by Rahul Menon",
      actor: "CUS-10284",
      time: "22 Dec 2026, 07:00 PM",
    },
  ],
  reportsCount: 0,
  adminNotes: [
    {
      author: "Ananya Rao",
      time: "22 Dec 2026, 08:50 PM",
      body: "Verified Calicut Sports Arena slot availability with partner; match capacity looks accurate.",
    },
  ],
};

function initialsFromName(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function buildDetailFromMatch(match: CoPlayerMatch): CoPlayerMatchDetail {
  const fillPercent = Math.round((match.joined / match.capacity) * 100);
  const participant: MatchParticipant = {
    initials: initialsFromName(match.creator),
    name: match.creator,
    customerId: `CUS-${match.id.slice(-5)}`,
    phone: "+91 98000 00000",
    joinedDate: match.date,
    participation: "Confirmed",
    accountStatus: "Active",
    role: "Creator",
  };

  return {
    match,
    displayTitle: match.title,
    visibility: match.status === "Reported" ? "Public" : "Public",
    scheduleLabel: `Match: ${match.date}, ${match.time}`,
    createdLabel: `Created ${match.date}`,
    lastUpdated: match.date,
    daysUntilMatch: 3,
    description: `${match.sport} Co-Player match at ${match.venue}, ${match.city}.`,
    matchFormat: "Open format",
    skillLevel: "All levels",
    matchType: "Community",
    entryFee: "Free",
    minPlayers: Math.max(2, Math.floor(match.capacity / 2)),
    durationMins: 90,
    endTime: match.time,
    timeZone: "IST (UTC+05:30)",
    address: `${match.venue}, ${match.city}`,
    state: "Kerala",
    coverImage: THUMB_TREK,
    venueImage: THUMB_TREK,
    creator: {
      name: match.creator,
      customerId: participant.customerId,
      phone: participant.phone,
      accountStatus: "Active",
      joinedSportivad: "01 Jan 2025",
      totalMatchesCreated: 2,
    },
    fillPercent,
    participants: [participant],
    activity: [
      {
        title: `Match created by ${match.creator}`,
        actor: participant.customerId,
        time: match.date,
      },
    ],
    reportsCount: match.reports,
    adminNotes: [],
  };
}

const midnightFutsalDetail: CoPlayerMatchDetail = {
  ...buildDetailFromMatch(coPlayerMatches.find((m) => m.id === "CPM-10487")!),
  displayTitle: "Midnight Futsal",
  description:
    "Late-night futsal session at Kochi Arena. Reported for misleading location — pending moderation review.",
  matchFormat: "6v6 Futsal",
  entryFee: "₹150 / player",
  reportsCount: 2,
  visibility: "Public",
  activity: [
    {
      title: "Match reported for misleading location",
      actor: "Karthik S",
      time: "22 Dec 2026, 11:20 PM",
    },
    {
      title: "Match created by Roshan V",
      actor: "CUS-10487",
      time: "21 Dec 2026, 10:30 PM",
    },
  ],
};

export function getCoPlayerMatchDetail(matchId: string): CoPlayerMatchDetail | null {
  if (matchId === "CPM-10482") return weekendFootballDetail;
  if (matchId === "CPM-10487") return midnightFutsalDetail;
  const match = coPlayerMatches.find((m) => m.id === matchId);
  if (!match) return null;
  return buildDetailFromMatch(match);
}

export function getAllCoPlayerMatchIds(): string[] {
  return coPlayerMatches.map((m) => m.id);
}

export function matchStatusLabel(status: MatchStatus) {
  return status;
}