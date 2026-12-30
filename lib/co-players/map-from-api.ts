import type {
  BackendAdminCoplayerMatch,
  BackendCoplayerListCounts,
  BackendCoplayerMatchStatus,
} from "@/lib/sportivad/api-types";
import {
  coPlayerStats,
  type CoPlayerMatch,
  type MatchStatus,
  type MatchTab,
} from "@/lib/co-players-data";

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const timeFmt = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
});

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateFmt.format(d);
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return timeFmt.format(d);
}

export function displayMatchId(matchId: string): string {
  const clean = matchId.replace(/-/g, "").toUpperCase();
  if (clean.length >= 5) return `CPM-${clean.slice(0, 5)}`;
  return matchId;
}

function matchTitle(row: BackendAdminCoplayerMatch): string {
  const about = row.about?.trim();
  if (about) return about.length > 80 ? `${about.slice(0, 77)}…` : about;
  const desc = row.description?.trim();
  if (desc) return desc.length > 80 ? `${desc.slice(0, 77)}…` : desc;
  return `${row.sport} at ${row.venueName}`;
}

function mapMatchStatus(status: BackendCoplayerMatchStatus, startAt: string): MatchStatus {
  const start = new Date(startAt);
  const future = !Number.isNaN(start.getTime()) && start.getTime() > Date.now();
  switch (status) {
    case "open":
      return future ? "Upcoming" : "Open";
    case "full":
      return future ? "Upcoming" : "Full";
    case "cancelled":
      return "Cancelled";
    case "completed":
      return "Completed";
    default:
      return "Open";
  }
}

function cityLabel(row: BackendAdminCoplayerMatch): string {
  const city = row.city?.trim();
  if (city) return city;
  const addr = row.venueAddress?.trim();
  if (!addr) return "—";
  const parts = addr.split(",").map((p) => p.trim()).filter(Boolean);
  return parts.length > 0 ? parts[parts.length - 1]! : "—";
}

export function mapBackendCoplayerMatch(row: BackendAdminCoplayerMatch): CoPlayerMatch {
  return {
    id: row.id,
    title: matchTitle(row),
    creator: row.host.fullName?.trim() || "Host",
    sport: row.sport,
    venue: row.venueName,
    city: cityLabel(row),
    date: formatDate(row.startAt),
    time: formatTime(row.startAt),
    joined: row.joinedCount,
    capacity: row.maxPlayers,
    status: mapMatchStatus(row.status, row.startAt),
    reports: row.reportCount ?? 0,
  };
}

export function matchTabToApiStatus(tab: MatchTab): string | undefined {
  switch (tab) {
    case "all":
      return undefined;
    case "Open":
      return "open";
    case "Full":
      return "full";
    case "Upcoming":
      return "upcoming";
    case "Completed":
      return "completed";
    case "Cancelled":
      return "cancelled";
    case "Reported":
      return "reported";
    default:
      return undefined;
  }
}

export function mapMatchTabCounts(counts: BackendCoplayerListCounts): Record<MatchTab, number> {
  return {
    all: counts.all,
    Open: counts.open,
    Full: counts.full,
    Upcoming: counts.upcoming,
    Completed: counts.completed,
    Cancelled: counts.cancelled,
    Reported: counts.reported,
  };
}

export function mapCoplayerStats(counts: BackendCoplayerListCounts): typeof coPlayerStats {
  return {
    total: {
      value: counts.all.toLocaleString("en-IN"),
      footnote: "Live from Sportivad API",
    },
    active: {
      value: counts.open.toLocaleString("en-IN"),
      footnote: "Open for players",
    },
    participants: {
      value: counts.participants.toLocaleString("en-IN"),
      footnote: "Joined across matches",
    },
    completed: {
      value: counts.completed.toLocaleString("en-IN"),
      footnote: "Successfully played",
    },
    upcoming: {
      value: counts.upcoming.toLocaleString("en-IN"),
      footnote: "Scheduled matches",
    },
    reported: {
      value: counts.reported.toLocaleString("en-IN"),
      footnote: "Needs attention",
    },
  };
}