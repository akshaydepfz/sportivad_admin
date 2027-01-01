import type { BackendCoplayerMatchDetail } from "@/lib/sportivad/api-types";
import type { CoPlayerMatchDetail, MatchParticipant } from "@/lib/co-player-match-detail-data";
import { displayCustomerId } from "@/lib/customers/map-from-api";
import {
  displayMatchId,
  mapBackendCoplayerMatch,
} from "@/lib/co-players/map-from-api";

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dateLongFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateFmt.format(d);
}

function formatDateLong(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateLongFmt.format(d);
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateTimeFmt.format(d);
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(d);
}

function endTimeLabel(startAt: string, durationMinutes?: number | null): string {
  const start = new Date(startAt);
  if (Number.isNaN(start.getTime())) return "—";
  const mins = durationMinutes && durationMinutes > 0 ? durationMinutes : 90;
  const end = new Date(start.getTime() + mins * 60_000);
  return formatTime(end.toISOString());
}

function skillLabel(skill: string): string {
  switch (skill.trim().toLowerCase()) {
    case "beginner":
      return "Beginner";
    case "intermediate":
      return "Intermediate";
    case "advanced":
      return "Advanced";
    default:
      return skill || "All levels";
  }
}

function entryFeeLabel(amount: number, currency: string): string {
  if (!amount || amount <= 0) return "Free";
  if (currency.toUpperCase() === "INR") return `₹${amount.toLocaleString("en-IN")} / player`;
  return `${amount} ${currency} / player`;
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "—";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

function accountStatus(profileCompleted: boolean): MatchParticipant["accountStatus"] {
  return profileCompleted ? "Active" : "Inactive";
}

function mapParticipant(p: BackendCoplayerMatchDetail["participants"][0]): MatchParticipant {
  const userId = p.userId ?? "";
  return {
    initials: initialsFromName(p.fullName),
    name: p.fullName,
    customerId: userId ? displayCustomerId(userId) : "—",
    phone: p.phone?.trim() || "—",
    joinedDate: formatDate(p.joinedAt),
    participation: "Confirmed",
    accountStatus: accountStatus(p.profileCompleted),
    role: p.isHost ? "Creator" : undefined,
  };
}

export function mapBackendCoplayerMatchDetail(row: BackendCoplayerMatchDetail): CoPlayerMatchDetail {
  const match = mapBackendCoplayerMatch(row);
  const participants = row.participants.map(mapParticipant);
  const hostJoin = row.participants.find((p) => p.isHost);
  const hostUserId = row.host.userId || row.hostUserId;
  const fillPercent =
    row.maxPlayers > 0 ? Math.round((row.joinedCount / row.maxPlayers) * 100) : 0;

  const start = new Date(row.startAt);
  const daysUntilMatch = Number.isNaN(start.getTime())
    ? 0
    : Math.max(0, Math.ceil((start.getTime() - Date.now()) / 86_400_000));

  const description =
    row.description?.trim() ||
    row.about?.trim() ||
    `${row.sport} co-player match at ${row.venueName}.`;

  const coverUrl = row.coverImageUrl?.trim() || null;
  const hostParticipant = participants.find((p) => p.role === "Creator");

  return {
    match,
    displayTitle: match.title,
    visibility: row.hiddenAt ? "Hidden" : "Public",
    scheduleLabel: `Match: ${match.date}, ${match.time} – ${endTimeLabel(row.startAt, row.durationMinutes)}`,
    createdLabel: `Created ${formatDateLong(row.createdAt)}`,
    lastUpdated: formatDateTime(row.updatedAt),
    daysUntilMatch,
    description,
    matchFormat: row.sport,
    skillLevel: skillLabel(row.skillRequired),
    matchType: "Community",
    entryFee: entryFeeLabel(row.costPerPlayer, row.currency),
    minPlayers: Math.max(2, Math.floor(row.maxPlayers / 2)),
    durationMins: row.durationMinutes && row.durationMinutes > 0 ? row.durationMinutes : 90,
    endTime: endTimeLabel(row.startAt, row.durationMinutes),
    timeZone: "IST (UTC+05:30)",
    address: row.venueAddress?.trim() || `${row.venueName}, ${match.city}`,
    state: "—",
    coverImage: coverUrl,
    venueImage: coverUrl,
    creator: {
      name: row.host.fullName?.trim() || hostJoin?.fullName || "Host",
      customerId: hostUserId ? displayCustomerId(hostUserId) : "—",
      phone: hostParticipant?.phone || hostJoin?.phone?.trim() || "—",
      accountStatus: hostParticipant?.accountStatus ?? (row.host.verified ? "Active" : "Inactive"),
      joinedSportivad: "—",
      totalMatchesCreated: row.hostMatchesCreated,
    },
    fillPercent,
    participants,
    activity: [
      {
        title: `Match created by ${row.host.fullName}`,
        actor: hostUserId ? displayCustomerId(hostUserId) : "Host",
        time: formatDateTime(row.createdAt),
      },
    ],
    reportsCount: row.reportCount ?? 0,
    adminNotes:
      row.hiddenAdminNote?.trim() ?
        [
          {
            author: "Sportivad Admin",
            time: formatDateTime(row.updatedAt),
            body: row.hiddenAdminNote.trim(),
          },
        ]
      : [],
  };
}

export { displayMatchId };