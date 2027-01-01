"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarClock,
  Download,
  Flag,
  RefreshCw,
  Search,
  Trophy,
  UserRound,
  Users,
} from "lucide-react";
import type { AdminCoplayersListResult } from "@/lib/co-players/admin-co-players";
import { displayMatchId } from "@/lib/co-players/map-from-api";
import { downloadCoPlayersExcel } from "@/lib/export/co-players-excel";
import {
  type CoPlayerMatch,
  type MatchTab,
  hideMatchReasons,
  matchCities,
  matchSports,
  matchTabLabels,
} from "@/lib/co-players-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function matchStatusBadge(status: CoPlayerMatch["status"]) {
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
    case "Upcoming":
      return <Badge variant="neutral">Upcoming</Badge>;
    case "Completed":
      return <Badge variant="neutral">Completed</Badge>;
    case "Cancelled":
      return (
        <Badge variant="error" dot>
          Cancelled
        </Badge>
      );
    default:
      return (
        <Badge variant="warning" dot>
          Reported
        </Badge>
      );
  }
}

export function CoPlayersManagement({ initial }: { initial: AdminCoplayersListResult }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MatchTab>("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sport, setSport] = useState("All");
  const [city, setCity] = useState("All");
  const [reportFilter, setReportFilter] = useState("All");
  const [hideModalMatch, setHideModalMatch] = useState<CoPlayerMatch | null>(null);
  const [hideReason, setHideReason] = useState("");
  const [hideNote, setHideNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [listState, setListState] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const skipNextFetch = useRef(true);

  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(handle);
  }, [search]);

  useEffect(() => {
    if (skipNextFetch.current && activeTab === "all" && debouncedSearch === "") {
      skipNextFetch.current = false;
      return;
    }
    skipNextFetch.current = false;

    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const params = new URLSearchParams({ tab: activeTab });
        if (debouncedSearch) params.set("q", debouncedSearch);
        const res = await fetch(`/api/admin/coplayer-matches?${params.toString()}`);
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error ?? "Failed to load co-player matches");
        }
        const data = (await res.json()) as AdminCoplayersListResult;
        if (!cancelled) setListState(data);
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : "Failed to load co-player matches");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [activeTab, debouncedSearch]);

  const { stats, tabCounts, total, reportedQueue, source } = listState;

  const filtered = useMemo(() => {
    return listState.matches.filter((m) => {
      if (sport !== "All" && m.sport !== sport) return false;
      if (city !== "All" && m.city !== city) return false;
      if (reportFilter === "Reported Only" && m.reports === 0) return false;
      if (reportFilter === "No Reports" && m.reports > 0) return false;
      return true;
    });
  }, [listState.matches, sport, city, reportFilter]);

  function clearFilters() {
    setSearch("");
    setSport("All");
    setCity("All");
    setReportFilter("All");
  }

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  function openHideModal(match: CoPlayerMatch) {
    setHideModalMatch(match);
    setHideReason("");
    setHideNote("");
  }

  function confirmHide() {
    if (!hideModalMatch || !hideReason) return;
    showToast(`Hidden match ${hideModalMatch.id}`);
    setHideModalMatch(null);
  }

  function handleExportActivity() {
    const ok = downloadCoPlayersExcel(filtered, { reportedQueue: reportedQueue });
    if (ok) showToast("Export started");
  }

  const reportedTabBadge = tabCounts.Reported;
  const canExport = filtered.length > 0 || reportedQueue.length > 0;

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl pb-section">
      <section
        aria-label="Co-Players header"
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-lg"
      >
        <div>
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
            Co-Players
          </h1>
          <p className="font-body text-body-md text-muted-text mt-gutter-xs">
            Monitor community matches, player participation and Co-Player activity across Sportivad.
            {source === "mock" ? (
              <span className="block text-label-sm text-amber-accent mt-gutter-xs">
                Using mock data — set SPORTIVAD_API_BASE_URL and sign in to load live co-player matches
                from the API.
              </span>
            ) : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <Button
            type="button"
            variant="secondary"
            className="py-gutter-sm text-label-lg"
            disabled={!canExport}
            onClick={handleExportActivity}
          >
            <Download className="w-4 h-4 text-muted-text" aria-hidden />
            Export Activity
          </Button>
          <Button className="py-gutter-sm text-label-lg">
            <RefreshCw className="w-4 h-4" aria-hidden />
            Refresh Data
          </Button>
        </div>
      </section>

      <section
        aria-label="Co-Player KPIs"
        className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-gutter-md"
      >
        <KpiCard
          label="Total Matches"
          value={stats.total.value}
          footnote={stats.total.footnote}
          icon={Trophy}
        />
        <KpiCard
          label="Active Matches"
          value={stats.active.value}
          footnote={stats.active.footnote}
          icon={UserRound}
          highlightValue
        />
        <KpiCard
          label="Participants"
          value={stats.participants.value}
          footnote={stats.participants.footnote}
          icon={Users}
        />
        <KpiCard
          label="Completed"
          value={stats.completed.value}
          footnote={stats.completed.footnote}
          icon={Trophy}
        />
        <KpiCard
          label="Upcoming"
          value={stats.upcoming.value}
          footnote={stats.upcoming.footnote}
          icon={CalendarClock}
        />
        <KpiCard
          label="Reported"
          value={stats.reported.value}
          footnote={stats.reported.footnote}
          icon={Flag}
          variant="amber"
        />
      </section>

      <article className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="px-gutter-lg pt-gutter-lg border-b border-border space-y-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">All Matches</h2>
          <div
            role="tablist"
            aria-label="Match status"
            className="flex flex-wrap gap-gutter-md border-b border-border"
          >
            {matchTabLabels.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-gutter-md border-b-2 font-label text-label-lg whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    active
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-text hover:text-on-surface"
                  }`}
                >
                  {tab.label}
                  {tab.id === "Reported" && reportedTabBadge > 0 ? (
                    <span className="ml-0.5 px-1.5 py-0.5 rounded-xs bg-amber-bg text-on-amber-bg text-label-sm tabular-nums">
                      {reportedTabBadge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs pb-gutter-md">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search match ID, title, or creator..."
                aria-label="Search matches"
                className="w-full pl-9 pr-3 py-1.5 rounded-sm bg-surface border border-border text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>
            <FilterSelect
              label="Sport"
              value={sport}
              onChange={setSport}
              allLabel="Sport: All"
              options={["All", ...matchSports]}
            />
            <FilterSelect
              label="City"
              value={city}
              onChange={setCity}
              allLabel="City: All"
              options={["All", ...matchCities]}
            />
            <FilterSelect
              label="Reports"
              value={reportFilter}
              onChange={setReportFilter}
              allLabel="Reports: All"
              options={["All", "Reported Only", "No Reports"]}
            />
            <button
              type="button"
              onClick={clearFilters}
              className="font-label text-label-md text-primary hover:underline whitespace-nowrap"
            >
              Clear all filters
            </button>
          </div>
        </div>

        {loadError ? (
          <p className="px-gutter-lg py-gutter-md font-label text-label-sm text-error" role="alert">
            {loadError}
          </p>
        ) : null}

        <div className="overflow-x-auto relative">
          {loading ? (
            <div
              className="absolute inset-0 bg-surface/60 z-10 flex items-center justify-center"
              aria-busy="true"
              aria-label="Loading matches"
            >
              <span className="font-label text-label-md text-muted-text">Loading…</span>
            </div>
          ) : null}
          <table className="w-full min-w-[1040px] text-left">
            <thead className="bg-surface-subtle/80 border-b border-border">
              <tr className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                {[
                  "Match",
                  "Created By",
                  "Sport",
                  "Venue / Location",
                  "Date & Time",
                  "Players",
                  "Status",
                  "Reports",
                  "Actions",
                ].map((col, i) => (
                  <th
                    key={col}
                    className={`px-2 py-gutter-md whitespace-nowrap ${
                      i === 0 ? "pl-gutter-lg" : ""
                    } ${col === "Actions" ? "pr-gutter-lg text-right" : ""} ${
                      col === "Players" ? "text-right" : ""
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-gutter-lg py-gutter-xl text-center font-body text-body-sm text-muted-text"
                  >
                    No matches match the selected filters.
                  </td>
                </tr>
              ) : (
                filtered.map((match) => (
                  <tr
                    key={match.id}
                    onClick={() => router.push(`/co-players/${match.id}`)}
                    className="hover:bg-surface-subtle/70 transition-colors cursor-pointer"
                  >
                    <td className="pl-gutter-lg pr-2 py-2.5 whitespace-nowrap">
                      <p className="font-label text-label-md text-on-surface">{match.title}</p>
                      <p className="font-label text-label-sm text-primary tabular-nums">
                        {displayMatchId(match.id)}
                      </p>
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap font-body text-body-sm text-on-surface">
                      {match.creator}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap font-body text-body-sm text-on-surface">
                      {match.sport}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">
                      <p className="font-body text-body-sm text-on-surface">{match.venue}</p>
                      <p className="font-body text-body-sm text-muted-text">{match.city}</p>
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">
                      <p className="font-body text-body-sm text-on-surface tabular-nums">{match.date}</p>
                      <p className="font-body text-body-sm text-muted-text tabular-nums">{match.time}</p>
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap text-right font-label text-label-md text-on-surface tabular-nums">
                      {match.joined}/{match.capacity}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">{matchStatusBadge(match.status)}</td>
                    <td
                      className={`px-2 py-2.5 whitespace-nowrap font-label text-label-sm tabular-nums ${
                        match.reports > 0 ? "text-on-amber-bg" : "text-muted-text"
                      }`}
                    >
                      {match.reports > 0 ? `${match.reports} reports` : "None"}
                    </td>
                    <td
                      className="pl-2 pr-gutter-lg py-2.5 whitespace-nowrap text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-end gap-2">
                        <Link
                          href={`/co-players/${match.id}`}
                          className="font-label text-label-sm text-primary hover:underline"
                        >
                          View Details
                        </Link>
                        <button
                          type="button"
                          onClick={() => openHideModal(match)}
                          className="px-2 py-1 rounded-sm border border-border bg-surface text-muted-text hover:text-on-surface hover:bg-surface-subtle font-label text-label-sm"
                        >
                          Hide
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="px-gutter-lg py-gutter-md border-t border-border font-body text-body-sm text-muted-text">
          Showing 1–{filtered.length} of {total.toLocaleString("en-IN")} matches
        </p>
      </article>

      <section
        aria-label="Reported matches moderation"
        className="bg-surface border border-border rounded-lg overflow-hidden"
      >
        <div className="px-gutter-xl py-gutter-lg border-b border-border flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Reported Matches & Moderation
            </h2>
            <p className="font-body text-body-sm text-muted-text mt-0.5">
              Review flagged community matches and take moderation action.
            </p>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-amber-bg text-on-amber-bg font-label text-label-sm tabular-nums">
            {reportedQueue.length} Pending Review
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left">
            <thead className="bg-surface-subtle/80 border-b border-border">
              <tr className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                {[
                  "Match",
                  "Reported By",
                  "Reason",
                  "Date",
                  "Reports",
                  "Review Status",
                  "Actions",
                ].map((col, i) => (
                  <th
                    key={col}
                    className={`px-2 py-gutter-md whitespace-nowrap ${
                      i === 0 ? "pl-gutter-lg" : ""
                    } ${col === "Actions" ? "pr-gutter-lg text-right" : ""} ${
                      ["Reports", "Date"].includes(col) ? "text-right" : ""
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {reportedQueue.map((row) => (
                <tr key={row.id} className="hover:bg-surface-subtle/70 transition-colors">
                  <td className="pl-gutter-lg pr-2 py-2.5 whitespace-nowrap">
                    <p className="font-label text-label-md text-on-surface">{row.title}</p>
                    <p className="font-label text-label-sm text-primary tabular-nums">{row.id}</p>
                  </td>
                  <td className="px-2 py-2.5 font-body text-body-sm text-on-surface">{row.reporter}</td>
                  <td className="px-2 py-2.5 font-body text-body-sm text-on-surface">{row.reason}</td>
                  <td className="px-2 py-2.5 font-body text-body-sm text-muted-text tabular-nums text-right">
                    {row.date}
                  </td>
                  <td className="px-2 py-2.5 text-right font-label text-label-md text-on-amber-bg tabular-nums">
                    {row.count}
                  </td>
                  <td className="px-2 py-2.5">
                    <Badge variant="warning">{row.reviewStatus}</Badge>
                  </td>
                  <td className="pl-2 pr-gutter-lg py-2.5 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => showToast(`Dismissed report for ${row.id}`)}
                      className="font-label text-label-sm text-muted-text hover:text-on-surface"
                    >
                      Dismiss
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const match = listState.matches.find(
                          (m) => m.id === row.id || displayMatchId(m.id) === row.id
                        );
                        if (match) openHideModal(match);
                      }}
                      className="px-2.5 py-1 rounded-sm bg-danger-bg text-on-danger-bg font-label text-label-sm hover:opacity-90"
                    >
                      Hide Match
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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

      {hideModalMatch ? (
        <>
          <div
            className="fixed inset-0 bg-on-background/40 z-40"
            aria-hidden
            onClick={() => setHideModalMatch(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="hide-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg"
          >
            <div className="w-full max-w-md bg-surface border border-border rounded-lg overflow-hidden shadow-xl">
              <div className="px-gutter-xl py-gutter-lg border-b border-border flex items-start justify-between gap-gutter-md">
                <div>
                  <h2
                    id="hide-modal-title"
                    className="font-headline text-headline-md text-on-surface"
                  >
                    Hide Co-Player Match
                  </h2>
                  <p className="font-body text-body-sm text-muted-text tabular-nums mt-0.5">
                    {hideModalMatch.title} · {hideModalMatch.id}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close dialog"
                  onClick={() => setHideModalMatch(null)}
                  className="p-1.5 rounded-sm border border-border text-muted-text hover:text-on-surface hover:bg-surface-subtle"
                >
                  ×
                </button>
              </div>
              <div className="px-gutter-xl py-gutter-lg space-y-gutter-md">
                <div>
                  <label
                    htmlFor="hide-reason"
                    className="font-label text-label-md text-on-surface block mb-1"
                  >
                    Reason for hiding
                  </label>
                  <select
                    id="hide-reason"
                    value={hideReason}
                    onChange={(e) => setHideReason(e.target.value)}
                    className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-body-sm text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <option value="">Select a reason...</option>
                    {hideMatchReasons.map((reason) => (
                      <option key={reason} value={reason}>
                        {reason}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="hide-note"
                    className="font-label text-label-md text-on-surface block mb-1"
                  >
                    Internal admin note <span className="text-muted-text">(optional)</span>
                  </label>
                  <textarea
                    id="hide-note"
                    value={hideNote}
                    onChange={(e) => setHideNote(e.target.value)}
                    rows={3}
                    className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus-visible:ring-2 focus-visible:ring-primary resize-y min-h-[80px]"
                    placeholder="Add context for the moderation log..."
                  />
                </div>
              </div>
              <div className="px-gutter-xl py-gutter-lg border-t border-border flex justify-end gap-gutter-sm">
                <Button variant="secondary" type="button" onClick={() => setHideModalMatch(null)}>
                  Cancel
                </Button>
                <Button type="button" onClick={confirmHide} disabled={!hideReason}>
                  Confirm Hide
                </Button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

function KpiCard({
  label,
  value,
  footnote,
  icon: Icon,
  highlightValue,
  variant,
}: {
  label: string;
  value: string;
  footnote: string;
  icon: import("react").ComponentType<{ className?: string }>;
  highlightValue?: boolean;
  variant?: "amber";
}) {
  const isAmber = variant === "amber";
  return (
    <article
      className={`rounded-lg border p-gutter-lg flex flex-col justify-between gap-2 h-full ${
        isAmber ? "bg-amber-surface border-amber-border" : "bg-surface border-border"
      }`}
    >
      <div className="flex items-center justify-between gap-1.5">
        <span
          className={`font-label text-label-md ${isAmber ? "text-on-amber-bg" : "text-muted-text"}`}
        >
          {label}
        </span>
        <span
          className={`w-7 h-7 rounded-sm flex items-center justify-center shrink-0 ${
            isAmber ? "bg-amber-bg text-on-amber-bg" : "bg-primary-tint text-primary"
          }`}
        >
          <Icon className="w-3.5 h-3.5" aria-hidden />
        </span>
      </div>
      <div>
        <p
          className={`font-headline text-headline-lg tabular-nums ${
            isAmber
              ? "text-on-amber-bg"
              : highlightValue
                ? "text-primary"
                : "text-on-surface"
          }`}
        >
          {value}
        </p>
        <p
          className={`font-label text-label-sm mt-0.5 ${
            isAmber ? "text-on-amber-bg" : "text-muted-text"
          }`}
        >
          {footnote}
        </p>
      </div>
    </article>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  allLabel: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className="rounded-sm border border-border bg-surface px-2.5 py-1.5 text-body-sm font-body text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt === "All" ? allLabel : opt}
        </option>
      ))}
    </select>
  );
}