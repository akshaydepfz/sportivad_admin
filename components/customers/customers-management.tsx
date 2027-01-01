"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarCheck,
  Download,
  MoreHorizontal,
  Search,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import type { AdminCustomersListResult } from "@/lib/customers/admin-customers";
import { displayCustomerId } from "@/lib/customers/map-from-api";
import { downloadCustomersExcel } from "@/lib/export/customers-excel";
import { type Customer, type CustomerTab, formatCustomerSpend } from "@/lib/customers-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const statusTabs: { id: CustomerTab; label: string }[] = [
  { id: "All", label: "All Customers" },
  { id: "Active", label: "Active" },
  { id: "Inactive", label: "Inactive" },
  { id: "Suspended", label: "Suspended" },
];

function formatTabCount(n: number) {
  return n.toLocaleString("en-IN");
}

function statusBadge(status: Customer["status"]) {
  switch (status) {
    case "Active":
      return (
        <Badge variant="success" dot>
          Active
        </Badge>
      );
    case "Inactive":
      return <Badge variant="neutral">Inactive</Badge>;
    default:
      return (
        <Badge variant="error" dot>
          Suspended
        </Badge>
      );
  }
}

export function CustomersManagement({ initial }: { initial: AdminCustomersListResult }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<CustomerTab>("All");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [regPeriod, setRegPeriod] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [city, setCity] = useState("All");
  const [activity, setActivity] = useState("All");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [modal, setModal] = useState<"suspend" | "activate" | null>(null);
  const [modalCustomer, setModalCustomer] = useState<Customer | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [listState, setListState] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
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
        const res = await fetch(`/api/admin/customers?${params.toString()}`);
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error ?? "Failed to load customers");
        }
        const data = (await res.json()) as AdminCustomersListResult;
        if (!cancelled) setListState(data);
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : "Failed to load customers");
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

  const { stats, tabCounts, total, source } = listState;

  const filtered = useMemo(() => {
    return listState.customers.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (regPeriod !== "All" && c.regPeriod !== regPeriod) return false;
      if (city !== "All" && c.city !== city) return false;
      if (activity === "Has Bookings" && c.bookings === 0) return false;
      if (activity === "No Bookings" && c.bookings > 0) return false;
      if (activity === "10+ Bookings" && c.bookings < 10) return false;
      return true;
    });
  }, [listState.customers, regPeriod, statusFilter, city, activity]);

  function clearFilters() {
    setRegPeriod("All");
    setStatusFilter("All");
    setCity("All");
    setActivity("All");
    setSearch("");
  }

  function handleExportCustomers() {
    downloadCustomersExcel(filtered);
  }

  function openAction(type: "suspend" | "activate", customer: Customer) {
    setMenuOpenId(null);
    setModalCustomer(customer);
    setModalError(null);
    setModal(type);
  }

  async function confirmModalAction() {
    if (!modalCustomer || !modal || listState.source !== "api") {
      setModal(null);
      return;
    }
    setModalLoading(true);
    setModalError(null);
    try {
      const path =
        modal === "suspend"
          ? `/api/admin/customers/${encodeURIComponent(modalCustomer.id)}/suspend`
          : `/api/admin/customers/${encodeURIComponent(modalCustomer.id)}/reactivate`;
      const res = await fetch(path, {
        method: "POST",
        headers: modal === "suspend" ? { "Content-Type": "application/json" } : undefined,
        body: modal === "suspend" ? JSON.stringify({}) : undefined,
      });
      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        throw new Error(payload?.error ?? "Request failed");
      }
      setModal(null);
      setModalCustomer(null);
      router.refresh();
    } catch (e) {
      setModalError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setModalLoading(false);
    }
  }

  const cities = ["Kozhikode", "Kochi", "Bengaluru", "Thrissur", "Malappuram", "Kannur"];

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl pb-section">
      <section
        aria-label="Customers header"
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-lg"
      >
        <div>
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
            Customers
          </h1>
          <p className="font-body text-body-md text-muted-text mt-gutter-xs">
            Manage registered customers, monitor engagement and view customer activity.
            {source === "mock" ? (
              <span className="block text-label-sm text-amber-accent mt-gutter-xs">
                Using mock data — set SPORTIVAD_API_BASE_URL and sign in to load live customers from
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
          onClick={handleExportCustomers}
        >
          <Download className="w-4 h-4 text-primary" aria-hidden />
          Export Customers
        </Button>
      </section>

      <section
        aria-label="Customer KPIs"
        className="grid sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md"
      >
        <KpiCard
          label="Total Customers"
          value={stats.total.value}
          footnote={stats.total.footnote}
          icon={Users}
        />
        <KpiCard
          label="Active Customers"
          value={stats.active.value}
          footnote={stats.active.footnote}
          icon={UserCheck}
          tint="primary"
        />
        <KpiCard
          label="New This Month"
          value={stats.newThisMonth.value}
          footnote={stats.newThisMonth.footnote}
          icon={UserPlus}
        />
        <KpiCard
          label="With Bookings"
          value={stats.withBookings.value}
          footnote={stats.withBookings.footnote}
          icon={CalendarCheck}
        />
      </section>

      <article className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="px-gutter-lg pt-gutter-lg border-b border-border space-y-gutter-md">
          <div
            role="tablist"
            aria-label="Customer status"
            className="flex flex-wrap gap-gutter-md border-b border-border"
          >
            {statusTabs.map((tab) => {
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
                  <span
                    className={`px-1.5 py-0.5 rounded-xs text-label-sm tabular-nums ${
                      active
                        ? "bg-primary-tint text-primary"
                        : "bg-surface-subtle text-muted-text"
                    }`}
                  >
                    {formatTabCount(tabCounts[tab.id])}
                  </span>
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
                placeholder="Search name, ID, phone, email or city..."
                aria-label="Search customers"
                className="w-full pl-8 pr-3 py-1.5 rounded-sm bg-surface border border-border text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <FilterSelect
              label="Registration"
              value={regPeriod}
              onChange={setRegPeriod}
              allLabel="All Periods"
              options={[
                "All",
                "2025-q1",
                "2025-q2",
                "2025-h2",
              ]}
              formatOption={(v) =>
                v === "All"
                  ? "All Periods"
                  : v === "2025-q1"
                    ? "Q1 2025"
                    : v === "2025-q2"
                      ? "Q2 2025"
                      : "H2 2025"
              }
            />
            <FilterSelect
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              allLabel="All Statuses"
              options={["All", "Active", "Inactive", "Suspended"]}
            />
            <FilterSelect
              label="City"
              value={city}
              onChange={setCity}
              allLabel="All Cities"
              options={["All", ...cities]}
            />
            <FilterSelect
              label="Activity"
              value={activity}
              onChange={setActivity}
              allLabel="Activity: All"
              options={["All", "Has Bookings", "No Bookings", "10+ Bookings"]}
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
              aria-label="Loading customers"
            >
              <span className="font-label text-label-md text-muted-text">Loading…</span>
            </div>
          ) : null}
          <table className="w-full min-w-[960px] text-left">
            <thead className="bg-surface-subtle/80 border-b border-border">
              <tr className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                {[
                  "Customer",
                  "Contact",
                  "City",
                  "Bookings",
                  "Total Spent",
                  "Registered / Active",
                  "Status",
                  "Actions",
                ].map((col, i) => (
                  <th
                    key={col}
                    className={`px-2 py-gutter-md whitespace-nowrap ${
                      i === 0 ? "pl-gutter-lg" : ""
                    } ${col === "Actions" ? "pr-gutter-lg text-right" : ""} ${
                      ["Bookings", "Total Spent"].includes(col) ? "text-right" : ""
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
                    colSpan={8}
                    className="px-gutter-lg py-gutter-xl text-center font-body text-body-sm text-muted-text"
                  >
                    No customers match the selected filters.
                  </td>
                </tr>
              ) : (
                filtered.map((customer) => (
                  <tr
                    key={customer.id}
                    onClick={() => router.push(`/customers/${customer.id}`)}
                    className="hover:bg-surface-subtle/70 transition-colors cursor-pointer"
                  >
                    <td className="pl-gutter-lg pr-2 py-2.5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-primary-tint text-primary font-label text-label-sm flex items-center justify-center shrink-0">
                          {customer.initials}
                        </span>
                        <div>
                          <p className="font-label text-label-md text-on-surface">{customer.name}</p>
                          <p className="font-label text-label-sm text-muted-text tabular-nums">
                            {displayCustomerId(customer.id)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">
                      <p className="font-body text-body-sm text-on-surface tabular-nums">
                        {customer.phone}
                      </p>
                      <p className="font-body text-body-sm text-muted-text max-w-44 truncate">
                        {customer.email}
                      </p>
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap font-body text-body-sm text-on-surface">
                      {customer.city}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap text-right font-label text-label-md text-on-surface tabular-nums">
                      {customer.bookings}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap text-right font-label text-label-md text-on-surface tabular-nums">
                      {formatCustomerSpend(customer.spent)}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">
                      <p className="font-body text-body-sm text-on-surface tabular-nums">
                        {customer.regDate}
                      </p>
                      <p className="font-body text-body-sm text-muted-text tabular-nums">
                        Active {customer.lastActive}
                      </p>
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">{statusBadge(customer.status)}</td>
                    <td
                      className="pl-2 pr-gutter-lg py-2.5 whitespace-nowrap text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-end gap-2 relative">
                        <Link
                          href={`/customers/${customer.id}`}
                          className="font-label text-label-sm text-primary hover:underline"
                        >
                          View Details
                        </Link>
                        <button
                          type="button"
                          aria-label={`More actions for ${customer.name}`}
                          aria-expanded={menuOpenId === customer.id}
                          onClick={() =>
                            setMenuOpenId((id) => (id === customer.id ? null : customer.id))
                          }
                          className="p-1 rounded-sm text-muted-text hover:text-on-surface hover:bg-surface-subtle"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                        {menuOpenId === customer.id ? (
                          <div className="absolute right-0 top-full mt-1 z-10 min-w-[160px] py-1 rounded-md bg-surface border border-border shadow-sm text-left">
                            {customer.status === "Suspended" ? (
                              <MenuButton
                                label="Activate Account"
                                onClick={() => openAction("activate", customer)}
                              />
                            ) : (
                              <MenuButton
                                label="Suspend Account"
                                onClick={() => openAction("suspend", customer)}
                              />
                            )}
                            <MenuButton label="View Bookings" onClick={() => setMenuOpenId(null)} />
                          </div>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className="px-gutter-lg py-gutter-md border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-muted-text tabular-nums">
            Showing 1–{filtered.length} of {formatTabCount(total)} customers
          </p>
          <nav aria-label="Table pagination" className="flex items-center gap-gutter-xs">
            <button
              type="button"
              disabled
              className="px-gutter-md py-1 rounded-sm border border-border font-label text-label-md text-muted-text opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              aria-current="page"
              className="px-gutter-md py-1 rounded-sm bg-primary text-on-primary font-label text-label-md"
            >
              1
            </button>
            <button
              type="button"
              className="px-gutter-md py-1 rounded-sm border border-border font-label text-label-md text-on-surface hover:bg-surface-subtle"
            >
              2
            </button>
            <button
              type="button"
              className="px-gutter-md py-1 rounded-sm border border-border font-label text-label-md text-on-surface hover:bg-surface-subtle"
            >
              Next
            </button>
          </nav>
        </footer>
      </article>

      {modal && modalCustomer ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-on-background/40">
          <div
            role="dialog"
            aria-modal
            className="w-full max-w-md bg-surface border border-border rounded-lg p-gutter-xl space-y-gutter-lg shadow-lg"
          >
            <h2 className="font-headline text-headline-md text-on-surface">
              {modal === "suspend" ? "Suspend Customer Account" : "Activate Customer Account"}
            </h2>
            <p className="font-body text-body-sm text-muted-text">
              {modal === "suspend"
                ? `Suspend ${modalCustomer.name} (${displayCustomerId(modalCustomer.id)})? They will not be able to book until reactivated.`
                : `Reactivate ${modalCustomer.name} (${displayCustomerId(modalCustomer.id)}) and restore booking access.`}
            </p>
            {modalError ? (
              <p className="font-label text-label-sm text-danger-accent">{modalError}</p>
            ) : null}
            {listState.source === "mock" ? (
              <p className="font-label text-label-sm text-amber-accent">
                Sign in with the API configured to suspend or reactivate live accounts.
              </p>
            ) : null}
            <div className="flex justify-end gap-gutter-sm">
              <Button variant="secondary" disabled={modalLoading} onClick={() => setModal(null)}>
                Cancel
              </Button>
              <Button
                variant="secondary"
                className={modal === "suspend" ? "text-danger-accent border-danger-accent/40" : ""}
                disabled={modalLoading || listState.source !== "api"}
                onClick={() => void confirmModalAction()}
              >
                {modalLoading
                  ? "Please wait…"
                  : modal === "suspend"
                    ? "Confirm Suspension"
                    : "Confirm Activation"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function KpiCard({
  label,
  value,
  footnote,
  icon: Icon,
  tint,
}: {
  label: string;
  value: string;
  footnote: string;
  icon: import("react").ComponentType<{ className?: string }>;
  tint?: "primary";
}) {
  return (
    <article
      className={`rounded-lg border p-gutter-lg flex flex-col justify-between gap-gutter-sm h-full ${
        tint === "primary" ? "bg-primary-tint/40 border-border" : "bg-surface border-border"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-label-md text-muted-text">{label}</span>
        <span className="w-7 h-7 rounded-sm bg-primary-tint flex items-center justify-center shrink-0 text-primary">
          <Icon className="w-3.5 h-3.5" aria-hidden />
        </span>
      </div>
      <div>
        <p className="font-headline text-headline-lg text-on-surface tabular-nums">{value}</p>
        <p className="font-label text-label-sm text-muted-text mt-0.5">{footnote}</p>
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
  formatOption,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  allLabel: string;
  formatOption?: (v: string) => string;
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
          {opt === "All" ? allLabel : formatOption ? formatOption(opt) : opt}
        </option>
      ))}
    </select>
  );
}

function MenuButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full px-gutter-md py-gutter-sm font-label text-label-md text-on-surface hover:bg-surface-subtle text-left"
    >
      {label}
    </button>
  );
}
