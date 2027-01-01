"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  MoreHorizontal,
  Search,
  ShieldAlert,
  Star,
  FileEdit,
} from "lucide-react";
import type { AdminListingsListResult } from "@/lib/listings/admin-listings";
import { displayListingId } from "@/lib/listings/map-from-api";
import { downloadListingsExcel } from "@/lib/export/listings-excel";
import { type Listing, type ListingTab, type ListingTypeTab } from "@/lib/listings-data";
import { ListingCoverImage } from "@/components/listings/listing-cover-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const statusTabs: { id: ListingTab; label: string; accent?: "amber" }[] = [
  { id: "All", label: "All" },
  { id: "Under Review", label: "Under Review", accent: "amber" },
  { id: "Published", label: "Published" },
  { id: "Draft", label: "Draft" },
  { id: "Rejected", label: "Rejected" },
  { id: "Hidden", label: "Hidden" },
  { id: "Archived", label: "Archived" },
];

const typeTabs: { id: ListingTypeTab; label: string }[] = [
  { id: "All", label: "All Listings" },
  { id: "Venue", label: "Venues" },
  { id: "Event", label: "Events" },
  { id: "Adventure", label: "Adventures" },
];

function formatTabCount(n: number) {
  return n.toLocaleString("en-IN");
}

function statusBadge(status: Listing["status"]) {
  switch (status) {
    case "Published":
      return (
        <Badge variant="success" dot>
          Published
        </Badge>
      );
    case "Rejected":
      return (
        <Badge variant="error" dot>
          Rejected
        </Badge>
      );
    case "Draft":
      return <Badge variant="neutral">Draft</Badge>;
    case "Hidden":
      return <Badge variant="neutral">Hidden</Badge>;
    case "Archived":
      return <Badge variant="neutral">Archived</Badge>;
    default:
      return (
        <Badge variant="warning" dot>
          Under Review
        </Badge>
      );
  }
}

function rowActionLabel(status: Listing["status"]) {
  return status === "Under Review" ? "Review" : "View";
}

export function ListingsManagement({ initial }: { initial: AdminListingsListResult }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ListingTab>("All");
  const [typeTab, setTypeTab] = useState<ListingTypeTab>("All");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [city, setCity] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [listState, setListState] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const skipNextFetch = useRef(true);

  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(handle);
  }, [search]);

  useEffect(() => {
    if (
      skipNextFetch.current &&
      activeTab === "All" &&
      typeTab === "All" &&
      debouncedSearch === ""
    ) {
      skipNextFetch.current = false;
      return;
    }
    skipNextFetch.current = false;

    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const params = new URLSearchParams({ tab: activeTab, type: typeTab });
        if (debouncedSearch) params.set("q", debouncedSearch);
        const res = await fetch(`/api/admin/listings?${params.toString()}`);
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error ?? "Failed to load listings");
        }
        const data = (await res.json()) as AdminListingsListResult;
        if (!cancelled) {
          setListState(data);
          setSelected(new Set());
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : "Failed to load listings");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [activeTab, typeTab, debouncedSearch]);

  const filtered = useMemo(() => {
    return listState.listings.filter((listing) => {
      if (statusFilter !== "All" && listing.status !== statusFilter) return false;
      if (category !== "All" && listing.category !== category) return false;
      if (city !== "All" && listing.city !== city) return false;
      return true;
    });
  }, [listState.listings, statusFilter, category, city]);

  const { stats, tabCounts, typeCounts, total, source } = listState;

  const allSelected = filtered.length > 0 && filtered.every((l) => selected.has(l.id));

  function toggleAll() {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(filtered.map((l) => l.id)));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function clearFilters() {
    setCategory("All");
    setCity("All");
    setStatusFilter("All");
    setSearch("");
  }

  function rowsToExport() {
    return selected.size > 0
      ? filtered.filter((l) => selected.has(l.id))
      : filtered;
  }

  function handleExportListings() {
    downloadListingsExcel(rowsToExport());
  }

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl">
      <section
        aria-label="Listings header"
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-lg"
      >
        <div>
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
            Listings
          </h1>
          <p className="font-body text-body-md text-muted-text mt-gutter-xs">
            Manage, review, and publish venues, events, and adventures across Sportivad.
            {source === "mock" ? (
              <span className="block text-label-sm text-amber-accent mt-gutter-xs">
                Using mock data — set SPORTIVAD_API_BASE_URL and sign in to load live listings from
                the API.
              </span>
            ) : null}
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          className="py-gutter-sm text-label-lg"
          disabled={filtered.length === 0}
          onClick={handleExportListings}
        >
          <Download className="w-4 h-4 text-primary" aria-hidden />
          Export Listings
        </Button>
      </section>

      <section
        aria-label="Listing statistics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-gutter-lg"
      >
        <StatCard
          label="Total Listings"
          value={stats.total.value}
          footnote={stats.total.footnote}
          icon={MapPin}
        />
        <StatCard
          label="Published"
          value={stats.published.value}
          footnote={stats.published.footnote}
          icon={CheckCircle2}
          iconTint="success"
        />
        <StatCard
          label="Under Review"
          value={stats.underReview.value}
          footnote={stats.underReview.footnote}
          icon={Clock}
          variant="amber"
        />
        <StatCard
          label="Draft"
          value={stats.draft.value}
          footnote={stats.draft.footnote}
          icon={FileEdit}
        />
        <StatCard
          label="Rejected"
          value={stats.rejected.value}
          footnote={stats.rejected.footnote}
          icon={ShieldAlert}
        />
      </section>

      <div className="space-y-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
          <div
            role="group"
            aria-label="Filter by listing type"
            className="inline-flex flex-wrap items-center p-1 rounded-md bg-surface border border-border gap-1"
          >
            {typeTabs.map((tab) => {
              const active = typeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTypeTab(tab.id)}
                  className={`type-tab px-gutter-md py-1.5 rounded-sm font-label text-label-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    active
                      ? "bg-primary text-on-primary"
                      : "text-muted-text hover:text-on-surface hover:bg-surface-subtle"
                  }`}
                >
                  {tab.label}{" "}
                  <span className={`ml-1 tabular-nums ${active ? "opacity-80" : ""}`}>
                    ({formatTabCount(typeCounts[tab.id])})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-b border-border overflow-x-auto">
          <div
            role="tablist"
            aria-label="Filter by listing status"
            className="flex items-center gap-gutter-lg min-w-max px-0"
          >
            {statusTabs.map((tab) => {
              const active = activeTab === tab.id;
              const amber = tab.accent === "amber";
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`status-tab pb-gutter-md border-b-2 font-label text-label-lg whitespace-nowrap inline-flex items-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    active
                      ? "border-primary text-primary"
                      : amber
                        ? "border-transparent text-on-amber-bg"
                        : "border-transparent text-muted-text hover:text-on-surface"
                  }`}
                >
                  {amber && !active ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-accent" aria-hidden />
                  ) : null}
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-xs font-label text-label-sm tabular-nums ${
                      active
                        ? "bg-primary-tint text-on-primary-tint"
                        : amber
                          ? "bg-amber-bg text-on-amber-bg"
                          : "bg-surface-subtle text-muted-text"
                    }`}
                  >
                    {formatTabCount(tabCounts[tab.id])}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <article className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="p-gutter-lg border-b border-border space-y-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-xs">
              <div className="relative flex-1 min-w-[180px]">
                <Search
                  className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search listing, partner, or ID..."
                  aria-label="Search listings"
                  className="w-full pl-8 pr-3 py-1.5 rounded-sm bg-surface border border-border text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <FilterSelect
                label="Category"
                value={category}
                onChange={setCategory}
                options={[
                  "All",
                  "Sports Venue",
                  "Tournaments & Marathons",
                  "Outdoor Adventures",
                  "Tour Packages",
                ]}
              />
              <FilterSelect
                label="City"
                value={city}
                onChange={setCity}
                options={["All", "Kozhikode", "Bangalore", "Wayanad", "Kochi", "Kannur"]}
              />
              <FilterSelect
                label="Status"
                value={statusFilter}
                onChange={setStatusFilter}
                options={["All", "Under Review", "Published", "Draft", "Rejected"]}
              />
              <Button variant="secondary" className="py-1.5 text-body-sm">
                More Filters
              </Button>
              <button
                type="button"
                onClick={clearFilters}
                className="font-label text-label-md text-primary hover:underline px-gutter-sm py-1.5"
              >
                Clear Filters
              </button>
            </div>

            {selected.size > 0 ? (
              <div className="flex flex-wrap items-center gap-gutter-md p-gutter-md rounded-md bg-primary-tint border border-border">
                <span className="font-label text-label-lg text-on-primary-tint tabular-nums">
                  {selected.size} listing{selected.size === 1 ? "" : "s"} selected
                </span>
                <button
                  type="button"
                  className="px-gutter-md py-1 rounded-sm bg-primary text-on-primary hover:bg-secondary font-label text-label-md"
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="px-gutter-md py-1 rounded-sm bg-surface border border-danger-accent/40 text-danger-accent hover:bg-danger-bg font-label text-label-md"
                >
                  Reject
                </button>
                <button
                  type="button"
                  className="px-gutter-md py-1 rounded-sm bg-surface border border-border text-on-surface hover:bg-surface-subtle font-label text-label-md"
                >
                  Hide
                </button>
                <button
                  type="button"
                  className="px-gutter-md py-1 rounded-sm bg-surface border border-border text-on-surface hover:bg-surface-subtle font-label text-label-md"
                >
                  Archive
                </button>
                <button
                  type="button"
                  onClick={handleExportListings}
                  className="px-gutter-md py-1 rounded-sm bg-surface border border-border text-on-surface hover:bg-surface-subtle font-label text-label-md"
                >
                  Export Selected
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(new Set())}
                  className="font-label text-label-md text-primary hover:underline"
                >
                  Clear
                </button>
              </div>
            ) : null}
          </div>

          {loadError ? (
            <p className="px-gutter-lg py-gutter-md font-body text-body-sm text-danger-accent">
              {loadError}
            </p>
          ) : null}

          <div
            className={`overflow-x-auto ${loading ? "opacity-60 pointer-events-none" : ""}`}
            aria-busy={loading}
          >
            <table className="w-full text-left border-collapse min-w-[1100px]">
              <thead>
                <tr className="border-b border-border bg-surface-subtle">
                  <th scope="col" className="pl-gutter-lg pr-gutter-sm py-gutter-md w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all listings"
                      checked={allSelected}
                      onChange={toggleAll}
                      className="w-4 h-4 rounded-xs border-border-strong text-primary focus:ring-primary"
                    />
                  </th>
                  {[
                    "Listing",
                    "Partner",
                    "Type / Category",
                    "Location",
                    "Price",
                    "Created",
                    "Status",
                    "Actions",
                  ].map((col) => (
                    <th
                      key={col}
                      scope="col"
                      className={`px-gutter-sm py-gutter-md font-label text-label-md text-muted-text whitespace-nowrap ${
                        col === "Actions" ? "pr-gutter-lg text-right" : ""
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
                      className="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-muted-text"
                    >
                      No listings match your filters.
                    </td>
                  </tr>
                ) : null}
                {filtered.map((listing) => (
                  <tr
                    key={listing.id}
                    onClick={() => router.push(`/listings/${listing.id}`)}
                    className="hover:bg-surface-subtle/40 transition-colors duration-(--duration-state-change) cursor-pointer"
                  >
                    <td
                      className="pl-gutter-lg pr-gutter-sm py-gutter-md"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        aria-label={`Select ${listing.title}`}
                        checked={selected.has(listing.id)}
                        onChange={() => toggleOne(listing.id)}
                        className="w-4 h-4 rounded-xs border-border-strong text-primary focus:ring-primary"
                      />
                    </td>
                    <td className="px-gutter-sm py-gutter-md min-w-[220px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <ListingCoverImage src={listing.thumbnail} alt="" />
                        <div className="min-w-0">
                          <p className="font-label text-label-lg text-on-surface font-medium truncate flex items-center gap-1">
                            {listing.title}
                            {listing.featured ? (
                              <Star
                                className="w-3.5 h-3.5 text-amber-accent fill-amber-accent shrink-0"
                                aria-label="Featured"
                              />
                            ) : null}
                          </p>
                          <p className="font-body text-body-sm text-primary tabular-nums" title={listing.id}>
                            {displayListingId(listing.id)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-gutter-sm py-gutter-md">
                      <div className="flex items-center gap-2 min-w-[140px]">
                        <span className="w-7 h-7 rounded-sm bg-primary-tint text-primary font-label text-label-sm flex items-center justify-center shrink-0">
                          {listing.partnerInitials}
                        </span>
                        <span className="font-label text-label-md text-on-surface truncate">
                          {listing.partnerName}
                        </span>
                      </div>
                    </td>
                    <td className="px-gutter-sm py-gutter-md whitespace-nowrap">
                      <p className="font-label text-label-md text-on-surface">{listing.type}</p>
                      <p className="font-body text-body-sm text-muted-text">{listing.category}</p>
                    </td>
                    <td className="px-gutter-sm py-gutter-md font-body text-body-sm text-on-surface whitespace-nowrap">
                      {listing.city}
                    </td>
                    <td className="px-gutter-sm py-gutter-md font-label text-label-md text-on-surface tabular-nums whitespace-nowrap">
                      {listing.price}
                    </td>
                    <td className="px-gutter-sm py-gutter-md font-body text-body-sm text-muted-text tabular-nums whitespace-nowrap">
                      {listing.createdDate}
                    </td>
                    <td className="px-gutter-sm py-gutter-md">{statusBadge(listing.status)}</td>
                    <td
                      className="px-gutter-lg py-gutter-md text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => router.push(`/listings/${listing.id}`)}
                          className="px-gutter-sm py-1 rounded-sm font-label text-label-md text-primary hover:bg-primary-tint"
                        >
                          {rowActionLabel(listing.status)}
                        </button>
                        <button
                          type="button"
                          aria-label={`More actions for ${listing.title}`}
                          onClick={() => router.push(`/listings/${listing.id}`)}
                          className="p-1.5 rounded-sm text-muted-text hover:text-on-surface hover:bg-surface-subtle"
                        >
                          <MoreHorizontal className="w-4 h-4" aria-hidden />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <footer className="px-gutter-lg py-gutter-md border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
            <p className="font-body text-body-sm text-muted-text tabular-nums">
              Showing 1–{filtered.length} of {formatTabCount(total)} listings
              {loading ? " (refreshing…)" : ""}
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <label className="flex items-center gap-gutter-sm font-label text-label-md text-muted-text">
                Rows per page:
                <select
                  defaultValue="10"
                  className="py-1 pl-2 pr-6 rounded-sm bg-surface border border-border text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                </select>
              </label>
              <nav aria-label="Table pagination" className="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  disabled
                  className="px-gutter-md py-1 rounded-sm border border-border font-label text-label-md text-muted-text opacity-50 cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  type="button"
                  aria-current="page"
                  className="px-gutter-md py-1 rounded-sm bg-primary text-on-primary font-label text-label-md tabular-nums"
                >
                  1
                </button>
                <button
                  type="button"
                  className="px-gutter-md py-1 rounded-sm border border-border font-label text-label-md text-on-surface hover:bg-surface-subtle"
                >
                  Next
                </button>
              </nav>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  footnote,
  icon: Icon,
  variant = "default",
  iconTint,
}: {
  label: string;
  value: string;
  footnote: string;
  icon: React.ComponentType<{ className?: string }>;
  variant?: "default" | "amber";
  iconTint?: "success";
}) {
  const amber = variant === "amber";
  return (
    <article
      className={`rounded-lg border p-gutter-lg flex flex-col justify-between gap-gutter-xs ${
        amber
          ? "bg-amber-surface border-amber-border"
          : "bg-surface border-border hover:border-border-strong"
      } transition-colors`}
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <span
          className={`font-label text-label-md font-medium ${amber ? "text-on-amber-bg" : "text-muted-text"}`}
        >
          {label}
        </span>
        <span
          className={`w-7 h-7 rounded-sm flex items-center justify-center ${
            amber
              ? "bg-amber-bg text-on-amber-bg"
              : iconTint === "success"
                ? "bg-success-bg text-primary"
                : "bg-surface-subtle text-primary"
          }`}
        >
          <Icon className="w-4 h-4" aria-hidden />
        </span>
      </div>
      <div>
        <p className="font-display text-display-md-mobile text-on-surface tabular-nums">{value}</p>
        <p
          className={`font-body text-body-sm mt-0.5 ${
            amber
              ? "text-on-amber-bg"
              : iconTint === "success"
                ? "text-primary"
                : "text-muted-text"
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
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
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
          {opt === "All" ? `All ${label === "Category" ? "Categories" : label === "City" ? "Cities" : "Statuses"}` : opt}
        </option>
      ))}
    </select>
  );
}