"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronRight,
  Download,
  Mail,
  MapPin,
  MoreHorizontal,
  Phone,
  Search,
  ShieldAlert,
} from "lucide-react";
import type { AdminPartnersListResult } from "@/lib/partners/admin-partners";
import { displayPartnerId } from "@/lib/partners/map-from-api";
import { downloadPartnersExcel } from "@/lib/export/partners-excel";
import { type Partner, type PartnerTab } from "@/lib/partners-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const tabs: { id: PartnerTab; label: string }[] = [
  { id: "All", label: "All Partners" },
  { id: "Under Review", label: "Pending Review" },
  { id: "Approved", label: "Approved" },
  { id: "Rejected", label: "Rejected" },
  { id: "Suspended", label: "Suspended" },
];

function verificationBadge(status: Partner["status"]) {
  switch (status) {
    case "Approved":
      return (
        <Badge variant="success" dot>
          Approved
        </Badge>
      );
    case "Rejected":
      return (
        <Badge variant="error" dot>
          Rejected
        </Badge>
      );
    case "Suspended":
      return <Badge variant="neutral">Suspended</Badge>;
    default:
      return (
        <Badge variant="warning" dot>
          Under Review
        </Badge>
      );
  }
}

export function PartnersManagement({ initial }: { initial: AdminPartnersListResult }) {
  const [activeTab, setActiveTab] = useState<PartnerTab>("All");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [city, setCity] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [listState, setListState] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const router = useRouter();
  const skipNextFetch = useRef(true);

  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(handle);
  }, [search]);

  useEffect(() => {
    if (skipNextFetch.current && activeTab === "All" && debouncedSearch === "") {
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
        const res = await fetch(`/api/admin/partners?${params.toString()}`);
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error ?? "Failed to load partners");
        }
        const data = (await res.json()) as AdminPartnersListResult;
        if (!cancelled) {
          setListState(data);
          setSelected(new Set());
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : "Failed to load partners");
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

  const filtered = useMemo(() => {
    return listState.partners.filter((p) => {
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (category !== "All" && p.category !== category) return false;
      if (city !== "All" && p.city !== city) return false;
      return true;
    });
  }, [listState.partners, statusFilter, category, city]);

  const { stats, tabCounts, total, source } = listState;

  const allSelected = filtered.length > 0 && filtered.every((p) => selected.has(p.id));

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((p) => p.id)));
    }
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleExportPartners() {
    const rows =
      selected.size > 0 ? filtered.filter((p) => selected.has(p.id)) : filtered;
    downloadPartnersExcel(rows);
  }

  return (
    <>
      <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl">
        <section
          aria-label="Partners header"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-lg"
        >
          <div>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
              Partners
            </h1>
            <p className="font-body text-body-md text-muted-text mt-gutter-xs">
              Manage partner applications, business verification, and approved platform partners.
              {source === "mock" ? (
                <span className="block text-label-sm text-amber-accent mt-gutter-xs">
                  Using mock data — set SPORTIVAD_API_BASE_URL and sign in to load live partners
                  the API.
                </span>
              ) : null}
            </p>
          </div>
          <Button
            variant="primary"
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExportPartners}
          >
            <Download className="w-4 h-4 text-accent-lime" aria-hidden />
            Export Partners
          </Button>
        </section>

        <section
          aria-label="Partner statistics"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg"
        >
          <StatCard
            label="Total Partners"
            value={stats.total.value}
            footnote={stats.total.delta}
            icon={Building2}
          />
          <StatCard
            label="Pending Review"
            value={stats.pending.value}
            footnote={stats.pending.label}
            icon={AlertCircle}
            variant="amber"
          />
          <StatCard
            label="Approved Partners"
            value={stats.approved.value}
            footnote={stats.approved.delta}
            icon={CheckCircle2}
          />
          <StatCard
            label="Rejected Applications"
            value={stats.rejected.value}
            footnote={stats.rejected.label}
            icon={ShieldAlert}
          />
        </section>

        <article className="bg-surface border border-border rounded-lg overflow-hidden">
          <div
            role="tablist"
            aria-label="Partner status"
            className="px-gutter-xl border-b border-border flex flex-wrap gap-gutter-lg"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`partner-tab py-gutter-md border-b-2 font-label text-label-lg inline-flex items-center gap-gutter-sm transition-colors duration-(--duration-state-change) ${
                    active
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-text hover:text-on-surface"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-xs text-label-sm tabular-nums ${
                      active
                        ? "bg-primary-tint text-on-primary-tint"
                        : "bg-surface-subtle text-muted-text"
                    }`}
                  >
                    {tabCounts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="px-gutter-xl py-gutter-lg border-b border-border space-y-gutter-md">
            <div className="flex flex-col xl:flex-row xl:items-center gap-gutter-md">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by business name, partner ID, email or phone..."
                  aria-label="Search partners"
                  className="w-full pl-8 pr-3 py-1.5 rounded-sm bg-surface border border-border text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="flex flex-wrap gap-gutter-sm">
                <FilterSelect
                  label="Category"
                  value={category}
                  onChange={setCategory}
                  options={[
                    "All",
                    "Sports Venue",
                    "Outdoor Adventures",
                    "Sports Academy",
                    "Gym",
                    "Tour Packages",
                  ]}
                />
                <FilterSelect
                  label="City"
                  value={city}
                  onChange={setCity}
                  options={["All", "Kozhikode", "Wayanad", "Bangalore", "Kochi", "Chennai"]}
                />
                <FilterSelect
                  label="Status"
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={["All", "Under Review", "Approved", "Rejected", "Suspended"]}
                />
                <Button variant="secondary" className="py-1.5">
                  More Filters
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setCategory("All");
                    setCity("All");
                    setStatusFilter("All");
                    setSearch("");
                  }}
                  className="font-label text-label-md text-primary hover:underline px-gutter-sm py-1.5"
                >
                  Clear Filters
                </button>
              </div>
            </div>

            {selected.size > 0 ? (
              <div className="flex flex-wrap items-center gap-gutter-md p-gutter-md rounded-md bg-primary-tint border border-border">
                <span className="font-label text-label-lg text-on-primary-tint tabular-nums">
                  {selected.size} partner{selected.size === 1 ? "" : "s"} selected
                </span>
                <Button variant="primary" className="py-1.5 text-label-md">
                  Approve Selected
                </Button>
                <Button
                  variant="secondary"
                  className="py-1.5 text-label-md text-danger-accent hover:bg-danger-bg"
                >
                  Reject Selected
                </Button>
              </div>
            ) : null}
          </div>

          {loadError ? (
            <p className="px-gutter-xl py-gutter-md font-body text-body-sm text-danger-accent">
              {loadError}
            </p>
          ) : null}

          <div
            className={`${loading ? "opacity-60 pointer-events-none" : ""}`}
            aria-busy={loading}
          >
            {filtered.length === 0 ? (
              <p className="px-gutter-lg lg:px-gutter-xl py-gutter-xl text-center font-body text-body-md text-muted-text">
                No partners match your filters.
              </p>
            ) : (
              <>
                <ul className="divide-y divide-border lg:hidden">
                  {filtered.map((partner) => (
                    <PartnerListCard
                      key={partner.id}
                      partner={partner}
                      selected={selected.has(partner.id)}
                      onToggleSelect={() => toggleOne(partner.id)}
                      onOpen={() => router.push(`/partners/${partner.id}`)}
                    />
                  ))}
                </ul>

                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-border bg-surface-subtle">
                        <th scope="col" className="pl-gutter-xl pr-gutter-sm py-gutter-md">
                          <input
                            type="checkbox"
                            aria-label="Select all partners"
                            checked={allSelected}
                            onChange={toggleAll}
                            className="w-4 h-4 rounded-xs border-border-strong text-primary focus:ring-primary"
                          />
                        </th>
                        {[
                          { label: "Partner / Business", className: "" },
                          { label: "Partner ID", className: "hidden xl:table-cell" },
                          { label: "Category", className: "" },
                          { label: "Location", className: "" },
                          { label: "Contact", className: "" },
                          { label: "Applied", className: "" },
                          { label: "Status", className: "" },
                          { label: "Actions", className: "pr-gutter-xl text-right" },
                        ].map((col) => (
                          <th
                            key={col.label}
                            scope="col"
                            className={`px-gutter-sm py-gutter-md font-label text-label-md text-muted-text ${col.className}`}
                          >
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filtered.map((partner) => (
                        <tr
                          key={partner.id}
                          onClick={() => router.push(`/partners/${partner.id}`)}
                          className="hover:bg-background transition-colors duration-(--duration-state-change) cursor-pointer"
                        >
                          <td
                            className="pl-gutter-xl pr-gutter-sm py-gutter-md align-top"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="checkbox"
                              aria-label={`Select ${partner.name}`}
                              checked={selected.has(partner.id)}
                              onChange={() => toggleOne(partner.id)}
                              className="w-4 h-4 rounded-xs border-border-strong text-primary focus:ring-primary"
                            />
                          </td>
                          <td className="px-gutter-sm py-gutter-md align-top">
                            <PartnerIdentity
                              partner={partner}
                              showIdOnCompact
                              compactIdClassName="xl:hidden"
                            />
                          </td>
                          <td
                            className="px-gutter-sm py-gutter-md align-top font-label text-label-md text-primary tabular-nums hidden xl:table-cell"
                            title={partner.id}
                          >
                            {displayPartnerId(partner.id)}
                          </td>
                          <td className="px-gutter-sm py-gutter-md align-top font-body text-body-sm text-muted-text break-words">
                            {partner.category}
                          </td>
                          <td className="px-gutter-sm py-gutter-md align-top font-body text-body-sm text-on-surface break-words">
                            {partner.city}, {partner.state}
                          </td>
                          <td className="px-gutter-sm py-gutter-md align-top min-w-0">
                            <PartnerContactLines partner={partner} />
                          </td>
                          <td className="px-gutter-sm py-gutter-md align-top font-body text-body-sm text-muted-text tabular-nums whitespace-nowrap">
                            {partner.appliedDate}
                          </td>
                          <td className="px-gutter-sm py-gutter-md align-top">
                            {verificationBadge(partner.status)}
                          </td>
                          <td
                            className="px-gutter-xl py-gutter-md text-right align-top"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              aria-label={`Actions for ${partner.name}`}
                              onClick={() => router.push(`/partners/${partner.id}`)}
                              className="p-1.5 rounded-sm text-muted-text hover:text-on-surface hover:bg-surface-subtle"
                            >
                              <MoreHorizontal className="w-4 h-4" aria-hidden />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          <footer className="px-gutter-xl py-gutter-md border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
            <p className="font-body text-body-sm text-muted-text tabular-nums">
              Showing 1–{filtered.length} of {total} partners
              {loading ? " (refreshing…)" : ""}.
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

    </>
  );
}

function StatCard({
  label,
  value,
  footnote,
  icon: Icon,
  variant = "default",
}: {
  label: string;
  value: string;
  footnote: string;
  icon: React.ComponentType<{ className?: string }>;
  variant?: "default" | "amber";
}) {
  const amber = variant === "amber";
  return (
    <article
      className={`rounded-lg border p-gutter-xl flex flex-col gap-gutter-md ${
        amber
          ? "bg-amber-surface border-amber-border"
          : "bg-surface border-border hover:border-border-strong"
      } transition-colors`}
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <span
          className={`font-label text-label-md ${amber ? "text-on-amber-bg" : "text-muted-text"}`}
        >
          {label}
        </span>
        <span
          className={`w-8 h-8 rounded-sm flex items-center justify-center ${
            amber ? "bg-amber-bg text-amber-accent" : "bg-surface-subtle text-primary"
          }`}
        >
          <Icon className="w-4 h-4" aria-hidden />
        </span>
      </div>
      <div>
        <p className="font-headline text-headline-lg text-on-surface tabular-nums">{value}</p>
        <p
          className={`font-body text-body-sm mt-gutter-xs ${amber ? "text-on-amber-bg" : "text-muted-text"}`}
        >
          {footnote}
        </p>
      </div>
    </article>
  );
}

function PartnerIdentity({
  partner,
  showIdOnCompact,
  compactIdClassName = "",
}: {
  partner: Partner;
  showIdOnCompact?: boolean;
  compactIdClassName?: string;
}) {
  return (
    <div className="flex items-start gap-gutter-md min-w-0">
      <span className="w-9 h-9 rounded-sm bg-primary-tint text-primary font-label text-label-lg flex items-center justify-center shrink-0">
        {partner.initials}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-label text-label-lg text-on-surface truncate">{partner.name}</p>
        <p className="font-body text-body-sm text-muted-text line-clamp-2">{partner.legalName}</p>
        {showIdOnCompact ? (
          <p
            className={`font-label text-label-sm text-primary mt-0.5 tabular-nums truncate ${compactIdClassName}`}
            title={partner.id}
          >
            {displayPartnerId(partner.id)}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function PartnerContactLines({ partner }: { partner: Partner }) {
  return (
    <div className="min-w-0 space-y-0.5">
      <p className="font-body text-body-sm text-on-surface truncate">{partner.contactName}</p>
      <p className="font-body text-body-sm text-muted-text truncate" title={partner.email}>
        {partner.email}
      </p>
      <p className="font-body text-body-sm text-muted-text truncate">{partner.phone}</p>
    </div>
  );
}

function PartnerListCard({
  partner,
  selected,
  onToggleSelect,
  onOpen,
}: {
  partner: Partner;
  selected: boolean;
  onToggleSelect: () => void;
  onOpen: () => void;
}) {
  return (
    <li>
      <article className="px-gutter-lg py-gutter-lg hover:bg-background transition-colors duration-(--duration-state-change)">
        <div className="flex gap-gutter-md">
          <input
            type="checkbox"
            aria-label={`Select ${partner.name}`}
            checked={selected}
            onChange={onToggleSelect}
            onClick={(e) => e.stopPropagation()}
            className="mt-1 w-4 h-4 shrink-0 rounded-xs border-border-strong text-primary focus:ring-primary"
          />
          <button
            type="button"
            onClick={onOpen}
            className="min-w-0 flex-1 text-left rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div className="flex items-start gap-gutter-md min-w-0 flex-1">
                <span className="w-10 h-10 rounded-sm bg-primary-tint text-primary font-label text-label-lg flex items-center justify-center shrink-0">
                  {partner.initials}
                </span>
                <div className="min-w-0">
                  <p className="font-label text-label-lg text-on-surface break-words">{partner.name}</p>
                  <p className="font-body text-body-sm text-muted-text line-clamp-2">{partner.legalName}</p>
                  <p className="font-label text-label-sm text-primary mt-gutter-xs tabular-nums">
                    {displayPartnerId(partner.id)}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-gutter-sm shrink-0">
                {verificationBadge(partner.status)}
                <ChevronRight className="w-4 h-4 text-muted-text shrink-0" aria-hidden />
              </div>
            </div>

            <dl className="mt-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-x-gutter-lg gap-y-gutter-sm pl-[52px] sm:pl-14">
              <div className="min-w-0">
                <dt className="font-label text-label-sm text-muted-text">Category</dt>
                <dd className="font-body text-body-sm text-on-surface break-words">{partner.category}</dd>
              </div>
              <div className="min-w-0">
                <dt className="font-label text-label-sm text-muted-text flex items-center gap-1">
                  <MapPin className="w-3 h-3 shrink-0" aria-hidden />
                  Location
                </dt>
                <dd className="font-body text-body-sm text-on-surface break-words">
                  {partner.city}, {partner.state}
                </dd>
              </div>
              <div className="min-w-0 sm:col-span-2">
                <dt className="font-label text-label-sm text-muted-text">Contact</dt>
                <dd className="font-body text-body-sm text-on-surface">{partner.contactName}</dd>
                <dd className="font-body text-body-sm text-muted-text flex items-center gap-1.5 min-w-0 mt-0.5">
                  <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{partner.email}</span>
                </dd>
                <dd className="font-body text-body-sm text-muted-text flex items-center gap-1.5 min-w-0 mt-0.5">
                  <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{partner.phone}</span>
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-label text-label-sm text-muted-text">Applied</dt>
                <dd className="font-body text-body-sm text-muted-text tabular-nums">{partner.appliedDate}</dd>
              </div>
            </dl>
          </button>
        </div>
      </article>
    </li>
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
      aria-label={`${label} filter`}
      className="py-1.5 pl-3 pr-8 rounded-sm bg-surface border border-border font-label text-label-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {label}: {opt}
        </option>
      ))}
    </select>
  );
}