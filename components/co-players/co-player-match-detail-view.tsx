"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Flag,
  MapPin,
  MoreHorizontal,
  Users,
} from "lucide-react";
import type { CoPlayerMatchDetail, MatchParticipant } from "@/lib/co-player-match-detail-data";
import { ListingCoverImage } from "@/components/listings/listing-cover-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function MatchCoverImage({
  src,
  alt,
  className,
}: {
  src: string | null;
  alt: string;
  className: string;
}) {
  const url = src?.trim();
  if (!url) return null;
  return <ListingCoverImage src={url} alt={alt} className={className} />;
}

const hideReasons = [
  "Inappropriate content",
  "Misleading location",
  "Spam",
] as const;

const cancelReasons = [
  "Venue unavailable",
  "Moderation policy violation",
  "Creator requested cancellation",
] as const;

function statusBadge(status: CoPlayerMatchDetail["match"]["status"]) {
  switch (status) {
    case "Open":
      return (
        <Badge variant="success" dot>
          Open
        </Badge>
      );
    case "Full":
      return (
        <Badge variant="primary" dot>
          Full
        </Badge>
      );
    case "Completed":
      return <Badge variant="neutral">Completed</Badge>;
    case "Cancelled":
      return (
        <Badge variant="error" dot>
          Cancelled
        </Badge>
      );
    case "Reported":
      return (
        <Badge variant="warning" dot>
          Reported
        </Badge>
      );
    default:
      return <Badge variant="neutral">Upcoming</Badge>;
  }
}

function accountBadge(status: MatchParticipant["accountStatus"]) {
  switch (status) {
    case "Active":
      return (
        <Badge variant="success" dot>
          Active
        </Badge>
      );
    case "Suspended":
      return (
        <Badge variant="error" dot>
          Suspended
        </Badge>
      );
    default:
      return <Badge variant="neutral">Inactive</Badge>;
  }
}

export function CoPlayerMatchDetailView({
  detail,
  source = "mock",
}: {
  detail: CoPlayerMatchDetail;
  source?: "api" | "mock";
}) {
  const router = useRouter();
  const { match } = detail;
  const [moreOpen, setMoreOpen] = useState(false);
  const [hideOpen, setHideOpen] = useState(false);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [hideReason, setHideReason] = useState("");
  const [hideNote, setHideNote] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isHidden = detail.visibility === "Hidden";
  const isTerminal = match.status === "Cancelled" || match.status === "Completed";
  const canModerate = source === "api";

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  async function postModeration(path: string, body?: Record<string, string | undefined>) {
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body ?? {}),
      });
      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        throw new Error(payload?.error ?? "Request failed");
      }
      router.refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Request failed");
      throw e;
    } finally {
      setActionLoading(false);
    }
  }

  const kpiCards = [
    { label: "Players Joined", value: String(match.joined), foot: "Current participants" },
    {
      label: "Available Slots",
      value: String(match.capacity - match.joined),
      foot: "Remaining capacity",
    },
    { label: "Maximum Players", value: String(match.capacity), foot: "Match capacity" },
    { label: "Match Reports", value: String(detail.reportsCount), foot: "Report count" },
    { label: "Days Until Match", value: String(detail.daysUntilMatch), foot: "Scheduled date" },
  ];

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl mx-auto space-y-gutter-xl pb-section">
      <Link
        href="/co-players"
        className="inline-flex items-center gap-gutter-sm font-label text-label-lg text-muted-text hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden />
        Back to Co-Players
      </Link>

      {source === "mock" ? (
        <p className="font-label text-label-sm text-amber-accent">
          Showing mock match detail — sign in with a configured API for live data.
        </p>
      ) : null}

      <section className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-gutter-xl border-b border-border space-y-gutter-lg">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-gutter-lg">
            <div className="min-w-0 flex gap-gutter-lg">
              <MatchCoverImage
                src={detail.coverImage}
                alt={`${detail.displayTitle} cover`}
                className="w-20 h-20 rounded-md hidden sm:block"
              />
              <div className="min-w-0">
                <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
                  {detail.displayTitle}
                </h1>
                <p className="font-label text-label-lg text-primary tabular-nums mt-0.5">{match.id}</p>
                <div className="flex flex-wrap items-center gap-gutter-sm mt-gutter-sm">
                  <Badge variant="neutral">{match.sport}</Badge>
                  {statusBadge(match.status)}
                  <Badge variant="neutral">{detail.visibility}</Badge>
                </div>
                <p className="font-body text-body-sm text-muted-text mt-gutter-sm tabular-nums">
                  {detail.scheduleLabel}
                </p>
                <p className="font-body text-body-sm text-muted-text">{detail.createdLabel}</p>
              </div>
            </div>
            <div className="flex flex-col items-stretch lg:items-end gap-gutter-sm shrink-0 items-start">
              {actionError ? (
                <p className="font-label text-label-sm text-danger-accent max-w-sm text-right">
                  {actionError}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-gutter-sm">
              {canModerate && !isTerminal ? (
                isHidden ? (
                  <Button
                    type="button"
                    variant="secondary"
                    className="text-label-md"
                    disabled={actionLoading}
                    onClick={() => {
                      setActionError(null);
                      setRestoreOpen(true);
                    }}
                  >
                    Restore Match
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    className="text-label-md"
                    disabled={actionLoading}
                    onClick={() => {
                      setActionError(null);
                      setHideOpen(true);
                    }}
                  >
                    Hide Match
                  </Button>
                )
              ) : null}
              {canModerate && !isTerminal ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="text-danger-accent border-danger-accent/40 text-label-md"
                  disabled={actionLoading}
                  onClick={() => {
                    setActionError(null);
                    setCancelOpen(true);
                  }}
                >
                  Cancel Match
                </Button>
              ) : null}
              <div className="relative">
                <Button
                  variant="secondary"
                  className="text-label-md px-2.5"
                  aria-expanded={moreOpen}
                  onClick={() => setMoreOpen((v) => !v)}
                >
                  <MoreHorizontal className="w-4 h-4" aria-hidden />
                  <span className="sr-only">More Actions</span>
                </Button>
                {moreOpen ? (
                  <div className="absolute right-0 top-full mt-1 z-20 min-w-[180px] bg-surface border border-border rounded-md shadow-lg py-1">
                    <button
                      type="button"
                      className="w-full px-gutter-md py-gutter-sm text-left font-label text-label-md hover:bg-surface-subtle flex items-center gap-2"
                      onClick={() => {
                        void navigator.clipboard.writeText(match.id);
                        showToast(`Copied ${match.id}`);
                        setMoreOpen(false);
                      }}
                    >
                      <Copy className="w-4 h-4 text-muted-text" aria-hidden />
                      Copy Match ID
                    </button>
                    <button
                      type="button"
                      className="w-full px-gutter-md py-gutter-sm text-left font-label text-label-md hover:bg-surface-subtle flex items-center gap-2"
                      onClick={() => {
                        showToast("Export started");
                        setMoreOpen(false);
                      }}
                    >
                      <Download className="w-4 h-4 text-muted-text" aria-hidden />
                      Export Match
                    </button>
                  </div>
                ) : null}
              </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-md">
            {kpiCards.map((kpi) => (
              <article
                key={kpi.label}
                className="rounded-lg border border-border bg-surface-subtle/50 p-gutter-md"
              >
                <p className="font-label text-label-sm text-muted-text">{kpi.label}</p>
                <p className="font-headline text-headline-md text-on-surface tabular-nums mt-0.5">
                  {kpi.value}
                </p>
                <p className="font-label text-label-sm text-secondary-text mt-0.5">{kpi.foot}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="lg:grid lg:grid-cols-3 lg:divide-x divide-border">
          <div className="lg:col-span-2 space-y-gutter-xl p-gutter-xl">
            <DetailSection title="Match Information">
              <p className="font-body text-body-sm text-on-surface mb-gutter-lg">{detail.description}</p>
              <dl className="grid sm:grid-cols-2 gap-x-gutter-xl gap-y-gutter-md font-body text-body-sm">
                <Field label="Match Title" value={detail.displayTitle} />
                <Field label="Sport" value={match.sport} />
                <Field label="Match Format" value={detail.matchFormat} />
                <Field label="Skill Level" value={detail.skillLevel} />
                <Field label="Match Type" value={detail.matchType} />
                <Field label="Entry Fee" value={detail.entryFee} />
                <Field label="Created Date" value="22 Dec 2026" />
                <Field label="Player Capacity" value={`${match.capacity} players`} />
                <Field label="Minimum Players" value={`${detail.minPlayers} players`} />
              </dl>
            </DetailSection>

            <DetailSection title="Match Schedule" badge={`${detail.durationMins} mins`}>
              <dl className="grid sm:grid-cols-2 gap-x-gutter-xl gap-y-gutter-md font-body text-body-sm">
                <Field label="Match Date" value={match.date} icon={Calendar} />
                <Field label="Start Time" value={match.time} icon={Clock} />
                <Field label="End Time" value={detail.endTime} icon={Clock} />
                <Field label="Duration" value="1 hr 30 mins" />
                <Field label="Time Zone" value={detail.timeZone} />
              </dl>
            </DetailSection>

            <DetailSection title="Location Details">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-md">
                <div>
                  <p className="font-label text-label-md text-on-surface">{match.venue}</p>
                  <p className="font-body text-body-sm text-muted-text mt-0.5">{detail.address}</p>
                  <p className="font-body text-body-sm text-on-surface mt-1">
                    {match.city}, {detail.state}
                  </p>
                </div>
                <Button variant="secondary" className="text-label-md">
                  <ExternalLink className="w-4 h-4" aria-hidden />
                  Get Directions
                </Button>
              </div>
              {detail.coverImage?.trim() || detail.venueImage?.trim() ? (
                <div className="grid sm:grid-cols-2 gap-gutter-md">
                  {detail.coverImage?.trim() ? (
                    <figure>
                      <figcaption className="font-label text-label-sm text-muted-text mb-1">
                        Match Cover Image
                      </figcaption>
                      <MatchCoverImage
                        src={detail.coverImage}
                        alt={`${detail.displayTitle} cover`}
                        className="w-full h-36 rounded-md"
                      />
                    </figure>
                  ) : null}
                  {detail.venueImage?.trim() ? (
                    <figure>
                      <figcaption className="font-label text-label-sm text-muted-text mb-1">
                        Venue Preview
                      </figcaption>
                      <MatchCoverImage
                        src={detail.venueImage}
                        alt={`${match.venue} preview`}
                        className="w-full h-36 rounded-md"
                      />
                    </figure>
                  ) : null}
                </div>
              ) : null}
            </DetailSection>

            <DetailSection
              title="Participants"
              subtitle="Players who have joined this Co-Player match."
              headerExtra={
                <div className="flex flex-wrap gap-gutter-md font-label text-label-sm text-muted-text">
                  <span>
                    Total joined: <strong className="text-on-surface">{match.joined}</strong>
                  </span>
                  <span>
                    Maximum capacity: <strong className="text-on-surface">{match.capacity}</strong>
                  </span>
                  <span>
                    Available slots:{" "}
                    <strong className="text-on-surface">{match.capacity - match.joined}</strong>
                  </span>
                </div>
              }
            >
              <div className="overflow-x-auto -mx-gutter-xl px-gutter-xl">
                <table className="w-full min-w-[920px] text-left">
                  <thead className="bg-surface-subtle/80 border-y border-border">
                    <tr className="font-label text-label-sm text-muted-text uppercase">
                      {[
                        "Player",
                        "Customer ID",
                        "Phone Number",
                        "Joined Date",
                        "Participation Status",
                        "Account Status",
                        "Actions",
                      ].map((col) => (
                        <th key={col} className="px-2 py-gutter-md whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {detail.participants.map((p) => (
                      <tr key={p.customerId} className="hover:bg-surface-subtle/60">
                        <td className="px-2 py-2.5 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-8 rounded-full bg-primary-tint text-primary font-label text-label-sm flex items-center justify-center">
                              {p.initials}
                            </span>
                            <div>
                              <p className="font-label text-label-md text-on-surface">{p.name}</p>
                              {p.role ? (
                                <span className="font-label text-label-sm text-primary">{p.role}</span>
                              ) : null}
                            </div>
                          </div>
                        </td>
                        <td className="px-2 py-2.5 font-label text-label-sm text-primary tabular-nums">
                          {p.customerId}
                        </td>
                        <td className="px-2 py-2.5 font-body text-body-sm tabular-nums">{p.phone}</td>
                        <td className="px-2 py-2.5 font-body text-body-sm tabular-nums">{p.joinedDate}</td>
                        <td className="px-2 py-2.5">
                          <Badge variant="success">{p.participation}</Badge>
                        </td>
                        <td className="px-2 py-2.5">{accountBadge(p.accountStatus)}</td>
                        <td className="px-2 py-2.5">
                          <Link
                            href={`/customers/${p.customerId}`}
                            className="font-label text-label-sm text-primary hover:underline"
                          >
                            View Customer
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DetailSection>

            <DetailSection title="Match Activity" badge={`${detail.activity.length} events`}>
              <ul className="space-y-gutter-md">
                {detail.activity.map((event, i) => (
                  <li
                    key={`${event.title}-${i}`}
                    className="flex gap-gutter-md pb-gutter-md border-b border-border last:border-0 last:pb-0"
                  >
                    <span className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" aria-hidden />
                    <div>
                      <p className="font-label text-label-md text-on-surface">{event.title}</p>
                      <p className="font-body text-body-sm text-muted-text">
                        · {event.actor} · {event.time}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </DetailSection>

            <DetailSection title="Reports & Safety" badge={detail.reportsCount > 0 ? `${detail.reportsCount} Reports` : undefined}>
              {detail.reportsCount === 0 ? (
                <p className="font-body text-body-sm text-muted-text flex items-center gap-2">
                  <Flag className="w-4 h-4" aria-hidden />
                  No reports have been submitted for this match.
                </p>
              ) : (
                <p className="font-body text-body-sm text-on-amber-bg bg-amber-bg/50 border border-amber-border rounded-md px-gutter-md py-gutter-sm">
                  This match has {detail.reportsCount} open reports. Review in the moderation queue on
                  Co-Players Management.
                </p>
              )}
            </DetailSection>

            <DetailSection
              title="Internal Admin Notes"
              subtitle="Internal only — not visible to customers"
            >
              <ul className="space-y-gutter-md mb-gutter-lg">
                {detail.adminNotes.map((note) => (
                  <li key={note.time} className="rounded-md border border-border bg-surface-subtle/60 p-gutter-md">
                    <p className="font-label text-label-md text-on-surface">{note.author}</p>
                    <p className="font-label text-label-sm text-muted-text tabular-nums">{note.time}</p>
                    <p className="font-body text-body-sm text-on-surface mt-gutter-sm">{note.body}</p>
                  </li>
                ))}
              </ul>
              <label htmlFor="internal-note" className="font-label text-label-md text-on-surface block mb-1">
                Add private internal note
              </label>
              <textarea
                id="internal-note"
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                rows={3}
                className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-body-sm resize-y min-h-[80px] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder="Add context for the moderation log..."
              />
              <Button
                className="mt-gutter-sm"
                variant="secondary"
                disabled={!internalNote.trim()}
                onClick={() => {
                  showToast("Internal note saved");
                  setInternalNote("");
                }}
              >
                Add Internal Note
              </Button>
            </DetailSection>
          </div>

          <aside className="p-gutter-xl space-y-gutter-xl bg-surface-subtle/30">
            <article className="bg-surface border border-border rounded-lg p-gutter-lg space-y-gutter-lg">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-headline-md text-on-surface">Match Creator</h2>
                <Link
                  href={`/customers/${detail.creator.customerId}`}
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  View Customer Profile
                </Link>
              </div>
              <div className="flex items-center gap-gutter-md">
                <span className="w-12 h-12 rounded-lg bg-primary-tint text-primary font-headline text-headline-md flex items-center justify-center">
                  {detail.creator.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <div>
                  <p className="font-label text-label-lg text-on-surface">{detail.creator.name}</p>
                  {accountBadge(detail.creator.accountStatus)}
                  <p className="font-body text-body-sm text-muted-text tabular-nums mt-1">
                    {detail.creator.customerId} · {detail.creator.phone}
                  </p>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-gutter-md font-body text-body-sm">
                <button type="button" className="text-left">
                  <dt className="font-label text-label-sm text-muted-text">Joined Sportivad</dt>
                  <dd className="text-on-surface tabular-nums">{detail.creator.joinedSportivad}</dd>
                </button>
                <button type="button" className="text-left">
                  <dt className="font-label text-label-sm text-muted-text">Total matches created</dt>
                  <dd className="text-on-surface">{detail.creator.totalMatchesCreated} matches</dd>
                </button>
              </dl>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-label text-label-md text-on-surface">Participation Progress</span>
                  <span className="font-label text-label-md text-primary tabular-nums">
                    {detail.fillPercent}% filled
                  </span>
                </div>
                <div className="h-2 rounded-full bg-surface-subtle border border-border overflow-hidden">
                  <div
                    className="h-full bg-secondary rounded-full"
                    style={{ width: `${detail.fillPercent}%` }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 mt-gutter-md text-center font-label text-label-sm">
                  <div>
                    <p className="text-muted-text">Joined</p>
                    <p className="text-on-surface tabular-nums">{match.joined} players</p>
                  </div>
                  <div>
                    <p className="text-muted-text">Available</p>
                    <p className="text-on-surface tabular-nums">{match.capacity - match.joined} slots</p>
                  </div>
                  <div>
                    <p className="text-muted-text">Capacity</p>
                    <p className="text-on-surface tabular-nums">{match.capacity} total</p>
                  </div>
                </div>
              </div>
            </article>

            <article className="bg-surface border border-border rounded-lg p-gutter-lg">
              <h2 className="font-headline text-headline-md text-on-surface mb-gutter-md">
                Match Visibility & Status
              </h2>
              <dl className="space-y-gutter-md font-body text-body-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-text">Match visibility</dt>
                  <dd className="font-label text-label-md text-on-surface">
                    {detail.visibility}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-text">Current match status</dt>
                  <dd>{statusBadge(match.status)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-text">Last updated</dt>
                  <dd className="tabular-nums text-on-surface">{detail.lastUpdated}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-text">Created by</dt>
                  <dd className="text-on-surface">{detail.creator.name}</dd>
                </div>
                <div className="flex items-start gap-2 pt-gutter-sm border-t border-border">
                  <MapPin className="w-4 h-4 text-muted-text shrink-0 mt-0.5" aria-hidden />
                  <div>
                    <p className="font-label text-label-md text-on-surface">{match.venue}</p>
                    <p className="text-muted-text">{match.city}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-muted-text">
                  <Users className="w-4 h-4" aria-hidden />
                  {match.joined} / {match.capacity} players joined
                </div>
              </dl>
            </article>
          </aside>
        </div>
      </section>

      {toast ? (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md shadow-lg"
        >
          {toast}
        </div>
      ) : null}

      {hideOpen ? (
        <Modal title="Hide Match" meta={`${match.title} · ${match.id}`} onClose={() => setHideOpen(false)}>
          <label className="font-label text-label-md text-on-surface block mb-1">Reason for hiding</label>
          <select
            value={hideReason}
            onChange={(e) => setHideReason(e.target.value)}
            className="w-full rounded-sm border border-border px-3 py-2 text-body-sm mb-gutter-md"
          >
            <option value="">Select a reason...</option>
            {hideReasons.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <label className="font-label text-label-md text-on-surface block mb-1">
            Optional internal admin note
          </label>
          <textarea
            value={hideNote}
            onChange={(e) => setHideNote(e.target.value)}
            rows={3}
            className="w-full rounded-sm border border-border px-3 py-2 text-body-sm mb-gutter-lg resize-y"
          />
          <div className="flex justify-end gap-gutter-sm">
            <Button variant="secondary" onClick={() => setHideOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!hideReason || actionLoading || !canModerate}
              onClick={() => {
                void (async () => {
                  try {
                    await postModeration(
                      `/api/admin/coplayer-matches/${encodeURIComponent(match.id)}/hide`,
                      { reason: hideReason, note: hideNote.trim() || undefined }
                    );
                    setHideOpen(false);
                    setHideReason("");
                    setHideNote("");
                    showToast(`Hidden ${match.id}`);
                  } catch {
                    /* actionError set */
                  }
                })();
              }}
            >
              {actionLoading ? "Hiding…" : "Confirm Hide"}
            </Button>
          </div>
        </Modal>
      ) : null}

      {restoreOpen ? (
        <Modal
          title="Restore Match"
          meta={`${detail.displayTitle} · ${match.id}`}
          onClose={() => setRestoreOpen(false)}
        >
          <p className="font-body text-body-sm text-muted-text mb-gutter-lg">
            Restoring this match will make it visible again in public Co-Player discovery for eligible
            players.
          </p>
          <div className="flex justify-end gap-gutter-sm">
            <Button variant="secondary" onClick={() => setRestoreOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={actionLoading || !canModerate}
              onClick={() => {
                void (async () => {
                  try {
                    await postModeration(
                      `/api/admin/coplayer-matches/${encodeURIComponent(match.id)}/restore`
                    );
                    setRestoreOpen(false);
                    showToast(`Restored ${match.id}`);
                  } catch {
                    /* actionError set */
                  }
                })();
              }}
            >
              {actionLoading ? "Restoring…" : "Restore Match"}
            </Button>
          </div>
        </Modal>
      ) : null}

      {cancelOpen ? (
        <Modal
          title="Cancel Match"
          meta={`${detail.displayTitle} · ${match.id}`}
          onClose={() => setCancelOpen(false)}
        >
          <label className="font-label text-label-md text-on-surface block mb-1">Cancellation reason</label>
          <select
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            className="w-full rounded-sm border border-border px-3 py-2 text-body-sm mb-gutter-lg"
          >
            <option value="">Select a reason...</option>
            {cancelReasons.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-gutter-sm">
            <Button variant="secondary" onClick={() => setCancelOpen(false)}>
              Keep Match
            </Button>
            <Button
              className="bg-danger-bg text-on-danger-bg hover:opacity-90"
              disabled={!cancelReason || actionLoading || !canModerate}
              onClick={() => {
                void (async () => {
                  try {
                    await postModeration(
                      `/api/admin/coplayer-matches/${encodeURIComponent(match.id)}/cancel`,
                      { reason: cancelReason }
                    );
                    setCancelOpen(false);
                    setCancelReason("");
                    showToast(`Cancelled ${match.id}`);
                  } catch {
                    /* actionError set */
                  }
                })();
              }}
            >
              {actionLoading ? "Cancelling…" : "Confirm Cancellation"}
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

function DetailSection({
  title,
  subtitle,
  badge,
  headerExtra,
  children,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  headerExtra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-gutter-md mb-gutter-lg">
        <div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
            {badge ? (
              <span className="px-2 py-0.5 rounded-full bg-surface-subtle border border-border font-label text-label-sm text-muted-text">
                {badge}
              </span>
            ) : null}
          </div>
          {subtitle ? (
            <p className="font-body text-body-sm text-muted-text mt-0.5">{subtitle}</p>
          ) : null}
        </div>
        {headerExtra}
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: import("react").ComponentType<{ className?: string }>;
}) {
  return (
    <div>
      <dt className="font-label text-label-sm text-muted-text">{label}</dt>
      <dd className="font-body text-body-sm text-on-surface mt-0.5 flex items-center gap-1.5">
        {Icon ? <Icon className="w-3.5 h-3.5 text-muted-text" aria-hidden /> : null}
        {value}
      </dd>
    </div>
  );
}

function Modal({
  title,
  meta,
  onClose,
  children,
}: {
  title: string;
  meta: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <>
      <div className="fixed inset-0 bg-on-background/40 z-40" aria-hidden onClick={onClose} />
      <div
        role="dialog"
        aria-modal
        className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg"
      >
        <div className="w-full max-w-md bg-surface border border-border rounded-lg p-gutter-xl shadow-xl">
          <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
          <p className="font-body text-body-sm text-muted-text tabular-nums mt-0.5">{meta}</p>
          <div className="mt-gutter-lg">{children}</div>
        </div>
      </div>
    </>
  );
}