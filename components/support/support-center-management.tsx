"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Clock,
  Download,
  Headphones,
  MessageCircle,
  RefreshCw,
  Search,
  Ticket,
} from "lucide-react";
import {
  categoryTableLabel,
  supportListTotal,
  supportStats,
  supportTabCounts,
  supportTickets,
  type SupportTab,
  type SupportTicketSummary,
  type TicketCategoryFilter,
  type TicketPriority,
  type UserType,
} from "@/lib/support-tickets-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TicketStatus } from "@/lib/support-tickets-data";

const statusTabs: { id: SupportTab; label: string }[] = [
  { id: "All", label: "All Tickets" },
  { id: "Open", label: "Open" },
  { id: "In Progress", label: "In Progress" },
  { id: "Waiting for Response", label: "Waiting for Response" },
  { id: "Resolved", label: "Resolved" },
  { id: "Closed", label: "Closed" },
];

function priorityBadge(priority: TicketPriority) {
  if (priority === "Urgent" || priority === "High") {
    return (
      <Badge variant="warning" dot>
        {priority}
      </Badge>
    );
  }
  return <Badge variant="neutral">{priority}</Badge>;
}

function statusBadge(status: TicketStatus) {
  switch (status) {
    case "Open":
      return (
        <Badge variant="success" dot>
          Open
        </Badge>
      );
    case "In Progress":
      return (
        <Badge variant="primary" dot>
          In Progress
        </Badge>
      );
    case "Waiting for Response":
      return (
        <Badge variant="warning" dot>
          Waiting
        </Badge>
      );
    case "Resolved":
      return <Badge variant="neutral">Resolved</Badge>;
    default:
      return <Badge variant="neutral">Closed</Badge>;
  }
}

export function SupportCenterManagement() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SupportTab>("All");
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState<"All" | TicketPriority>("All");
  const [userType, setUserType] = useState<"All" | UserType>("All");
  const [category, setCategory] = useState<"All" | TicketCategoryFilter>("All");
  const [agent, setAgent] = useState("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return supportTickets.filter((t) => {
      if (activeTab !== "All" && t.status !== activeTab) return false;
      if (priority !== "All" && t.priority !== priority) return false;
      if (userType !== "All" && t.userType !== userType) return false;
      if (category !== "All" && t.category !== category) return false;
      if (agent !== "All" && t.assignedAgent !== agent) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        t.id.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.requesterName.toLowerCase().includes(q) ||
        t.assignedAgent.toLowerCase().includes(q)
      );
    });
  }, [activeTab, search, priority, userType, category, agent]);

  function clearFilters() {
    setSearch("");
    setPriority("All");
    setUserType("All");
    setCategory("All");
    setAgent("All");
  }

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  function toggleRow(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map((t) => t.id)));
  }

  const kpiCards = [
    { label: "Total Tickets", ...supportStats.total, icon: Ticket },
    { label: "Open Tickets", ...supportStats.open, icon: Headphones },
    { label: "In Progress", ...supportStats.inProgress, icon: MessageCircle },
    { label: "Waiting", ...supportStats.waiting, icon: Clock },
    { label: "Resolved Today", ...supportStats.resolvedToday, icon: Ticket },
    { label: "Avg Resolution", ...supportStats.avgResolution, icon: Clock },
  ];

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl pb-section">
      <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-lg">
        <div>
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
            Support Center
          </h1>
          <p className="font-body text-body-md text-muted-text mt-gutter-xs">
            Manage customer and partner support requests in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-gutter-sm">
          <Button variant="secondary" className="text-label-lg py-gutter-sm">
            <Download className="w-4 h-4" aria-hidden />
            Export Tickets
          </Button>
          <Button className="text-label-lg py-gutter-sm" onClick={() => showToast("Refreshed tickets")}>
            <RefreshCw className="w-4 h-4" aria-hidden />
            Refresh
          </Button>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-gutter-md">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <article key={kpi.label} className="rounded-lg border border-border bg-surface p-gutter-lg">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-label text-label-sm text-muted-text">{kpi.label}</span>
                <span className="w-7 h-7 rounded-sm bg-surface-subtle flex items-center justify-center text-muted-text">
                  <Icon className="w-3.5 h-3.5" aria-hidden />
                </span>
              </div>
              <p className="font-headline text-headline-lg text-on-surface tabular-nums">{kpi.value}</p>
              <p className="font-label text-label-sm text-muted-text mt-0.5">{kpi.footnote}</p>
            </article>
          );
        })}
      </section>

      <article className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="px-gutter-lg pt-gutter-lg border-b border-border space-y-gutter-md">
          <div className="flex flex-wrap gap-gutter-md border-b border-border">
            {statusTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-gutter-md border-b-2 font-label text-label-lg whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-text hover:text-on-surface"
                }`}
              >
                {tab.label}
                <span
                  className={`px-1.5 py-0.5 rounded-xs text-label-sm tabular-nums ${
                    activeTab === tab.id
                      ? "bg-primary-tint text-primary"
                      : "bg-surface-subtle text-muted-text"
                  }`}
                >
                  {supportTabCounts[tab.id].toLocaleString("en-IN")}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs pb-gutter-sm">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ticket ID, subject, customer or agent..."
                aria-label="Search tickets"
                className="w-full pl-9 pr-3 py-1.5 rounded-sm border border-border bg-surface text-body-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>
            <FilterSelect
              label="Priority"
              value={priority}
              onChange={(v) => setPriority(v as "All" | TicketPriority)}
              options={["All", "Urgent", "High", "Medium", "Low"]}
              format={(v) => (v === "All" ? "All Priorities" : v)}
            />
            <FilterSelect
              label="User type"
              value={userType}
              onChange={(v) => setUserType(v as "All" | UserType)}
              options={["All", "Customer", "Partner"]}
              format={(v) => (v === "All" ? "User Type: All" : v)}
            />
            <FilterSelect
              label="Category"
              value={category}
              onChange={(v) => setCategory(v as "All" | TicketCategoryFilter)}
              options={[
                "All",
                "Booking Issue",
                "Payment Issue",
                "Account Issue",
                "Listing Issue",
                "Technical Issue",
              ]}
              format={(v) => (v === "All" ? "Category: All" : v)}
            />
            <FilterSelect
              label="Agent"
              value={agent}
              onChange={setAgent}
              options={["All", "Ananya Rao", "Sportivad Admin", "Support Team", "Unassigned"]}
              format={(v) => (v === "All" ? "Agent: All" : v)}
            />
            <button
              type="button"
              onClick={clearFilters}
              className="font-label text-label-md text-primary hover:underline"
            >
              Clear Filters
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md">
            <span className="font-label text-label-md text-muted-text tabular-nums">
              {selected.size} tickets selected
            </span>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                className="text-label-sm py-1"
                disabled={selected.size === 0}
                onClick={() => {
                  showToast(`Marked ${selected.size} in progress`);
                  setSelected(new Set());
                }}
              >
                Mark In Progress
              </Button>
              <Button
                variant="secondary"
                className="text-label-sm py-1"
                disabled={selected.size === 0}
                onClick={() => {
                  showToast(`Marked ${selected.size} resolved`);
                  setSelected(new Set());
                }}
              >
                Mark Resolved
              </Button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="bg-surface-subtle/80 border-b border-border">
              <tr className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                <th className="pl-gutter-lg pr-2 py-gutter-md w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all tickets"
                    checked={filtered.length > 0 && selected.size === filtered.length}
                    onChange={toggleAll}
                    className="rounded border-border"
                  />
                </th>
                {[
                  "Ticket ID",
                  "Subject",
                  "Submitted By",
                  "User Type",
                  "Category",
                  "Priority",
                  "Assigned To",
                  "Last Updated",
                  "Status",
                  "Actions",
                ].map((col) => (
                  <th key={col} className="px-2 py-gutter-md whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-gutter-lg py-gutter-xl text-center text-muted-text">
                    <p className="font-headline text-headline-md text-on-surface">No tickets found</p>
                    <p className="font-body text-body-sm mt-1">
                      Try adjusting your search or filter criteria.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((ticket) => (
                  <TicketRow
                    key={ticket.id}
                    ticket={ticket}
                    selected={selected.has(ticket.id)}
                    onToggle={() => toggleRow(ticket.id)}
                    onOpen={() => router.push(`/support/tickets/${ticket.id}`)}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="px-gutter-lg py-gutter-md border-t border-border font-body text-body-sm text-muted-text flex flex-wrap items-center justify-between gap-2">
          <span>
            Showing 1–{filtered.length} of {supportListTotal.toLocaleString("en-IN")} tickets
          </span>
          <nav aria-label="Ticket pagination" className="flex items-center gap-2 font-label text-label-md">
            <span className="text-muted-text mr-2">Rows: 10</span>
            <button type="button" className="px-3 py-1 rounded-sm border border-border text-muted-text" disabled>
              Previous
            </button>
            <span className="px-2 py-1 rounded-sm bg-primary-tint text-primary tabular-nums">1</span>
            <button type="button" className="px-2 text-muted-text hover:text-on-surface tabular-nums">
              2
            </button>
            <button type="button" className="px-3 py-1 rounded-sm border border-border">
              Next
            </button>
          </nav>
        </p>
      </article>

      {toast ? (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}

function TicketRow({
  ticket,
  selected,
  onToggle,
  onOpen,
}: {
  ticket: SupportTicketSummary;
  selected: boolean;
  onToggle: () => void;
  onOpen: () => void;
}) {
  return (
    <tr className="hover:bg-surface-subtle/70 cursor-pointer" onClick={onOpen}>
      <td className="pl-gutter-lg pr-2 py-2.5" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggle}
          aria-label={`Select ${ticket.id}`}
          className="rounded border-border"
        />
      </td>
      <td className="px-2 py-2.5 font-label text-label-md text-primary tabular-nums whitespace-nowrap">
        {ticket.id}
      </td>
      <td className="px-2 py-2.5 font-label text-label-md text-on-surface max-w-[200px] truncate">
        {ticket.subject}
      </td>
      <td className="px-2 py-2.5 font-body text-body-sm whitespace-nowrap">{ticket.requesterName}</td>
      <td className="px-2 py-2.5 font-body text-body-sm">{ticket.userType}</td>
      <td className="px-2 py-2.5 font-body text-body-sm">{categoryTableLabel(ticket.category)}</td>
      <td className="px-2 py-2.5 whitespace-nowrap">{priorityBadge(ticket.priority)}</td>
      <td className="px-2 py-2.5 font-body text-body-sm whitespace-nowrap">{ticket.assignedAgent}</td>
      <td className="px-2 py-2.5 font-body text-body-sm text-muted-text whitespace-nowrap">
        {ticket.lastUpdated}
      </td>
      <td className="px-2 py-2.5 whitespace-nowrap">{statusBadge(ticket.status)}</td>
      <td className="px-2 py-2.5 pr-gutter-lg whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
        <Link
          href={`/support/tickets/${ticket.id}`}
          className="font-label text-label-sm text-primary hover:underline"
        >
          Open Ticket
        </Link>
      </td>
    </tr>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  format,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  format: (v: string) => string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-sm border border-border bg-surface px-2.5 py-1.5 text-body-sm"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {format(opt)}
        </option>
      ))}
    </select>
  );
}