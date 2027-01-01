"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  CalendarClock,
  FileText,
  Mail,
  Megaphone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Smartphone,
  Users,
  X,
} from "lucide-react";
import {
  formatDeliveryRate,
  notificationCampaigns,
  notificationChannels,
  notificationListTotal,
  notificationStats,
  notificationTabCounts,
  type NotificationCampaign,
  type NotificationChannel,
  type NotificationStatus,
  type NotificationTab,
} from "@/lib/notifications-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const statusTabs: { id: NotificationTab; label: string }[] = [
  { id: "All", label: "All Campaigns" },
  { id: "Scheduled", label: "Scheduled" },
  { id: "Sending", label: "Sending" },
  { id: "Sent", label: "Sent" },
  { id: "Failed", label: "Failed" },
  { id: "Draft", label: "Drafts" },
];

function statusBadge(status: NotificationStatus) {
  switch (status) {
    case "Sent":
      return (
        <Badge variant="success" dot>
          Sent
        </Badge>
      );
    case "Scheduled":
      return (
        <Badge variant="warning" dot>
          Scheduled
        </Badge>
      );
    case "Sending":
      return (
        <Badge variant="primary" dot>
          Sending
        </Badge>
      );
    case "Failed":
      return (
        <Badge variant="error" dot>
          Failed
        </Badge>
      );
    case "Draft":
      return <Badge variant="neutral">Draft</Badge>;
  }
}

function channelIcons(channels: NotificationChannel[]) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-text">
      {channels.includes("Push") ? <Smartphone className="w-3.5 h-3.5" aria-label="Push" /> : null}
      {channels.includes("Email") ? <Mail className="w-3.5 h-3.5" aria-label="Email" /> : null}
      {channels.includes("SMS") ? <Megaphone className="w-3.5 h-3.5" aria-label="SMS" /> : null}
      <span className="font-label text-label-sm text-on-surface">{channels.join(" · ")}</span>
    </span>
  );
}

export function NotificationsManagement() {
  const [activeTab, setActiveTab] = useState<NotificationTab>("All");
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState<"All" | NotificationChannel>("All");
  const [drawerCampaign, setDrawerCampaign] = useState<NotificationCampaign | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return notificationCampaigns.filter((c) => {
      if (activeTab !== "All" && c.status !== activeTab) return false;
      if (channelFilter !== "All" && !c.channels.includes(channelFilter)) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.audience.toLowerCase().includes(q) ||
        c.createdBy.toLowerCase().includes(q)
      );
    });
  }, [activeTab, search, channelFilter]);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  const kpiCards = [
    { label: "Sent Today", ...notificationStats.sentToday, icon: Send },
    { label: "Scheduled", ...notificationStats.scheduled, icon: CalendarClock },
    { label: "Failed (24h)", ...notificationStats.failed24h, icon: Bell },
    { label: "Avg Open Rate", ...notificationStats.avgOpenRate, icon: Smartphone },
    { label: "Segments", ...notificationStats.activeSegments, icon: Users },
    { label: "Templates", ...notificationStats.templates, icon: FileText },
  ];

  return (
    <>
      <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl pb-section">
        <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-lg">
          <div>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
              Notifications
            </h1>
            <p className="font-body text-body-md text-muted-text mt-gutter-xs">
              Send and schedule push, email and SMS campaigns to customers and partners.
            </p>
          </div>
          <div className="flex flex-wrap gap-gutter-sm">
            <Button variant="secondary" className="text-label-lg py-gutter-sm" onClick={() => showToast("Refreshed campaigns")}>
              <RefreshCw className="w-4 h-4" aria-hidden />
              Refresh
            </Button>
            <Button className="text-label-lg py-gutter-sm" onClick={() => showToast("New campaign composer coming soon")}>
              <Plus className="w-4 h-4" aria-hidden />
              New Campaign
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

        <section
          aria-label="Delivery channels"
          className="grid sm:grid-cols-3 gap-gutter-md"
        >
          {notificationChannels.map((ch) => (
            <article
              key={ch.id}
              className="rounded-lg border border-border bg-surface p-gutter-lg flex items-start justify-between gap-gutter-md"
            >
              <div>
                <p className="font-label text-label-md text-on-surface">{ch.label}</p>
                <p className="font-body text-body-sm text-muted-text mt-0.5">{ch.detail}</p>
              </div>
              <Badge variant={ch.on ? "success" : "neutral"}>{ch.on ? "On" : "Off"}</Badge>
            </article>
          ))}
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
                  <span className="font-label text-label-sm tabular-nums text-muted-text">
                    {notificationTabCounts[tab.id].toLocaleString("en-IN")}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-gutter-xs pb-gutter-md">
              <div className="relative flex-1 min-w-[220px]">
                <Search
                  className="w-4 h-4 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search campaigns..."
                  aria-label="Search notification campaigns"
                  className="w-full pl-8 pr-3 py-1.5 rounded-sm bg-surface border border-border text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value as "All" | NotificationChannel)}
                aria-label="Filter by channel"
                className="rounded-sm border border-border bg-surface px-2.5 py-1.5 text-body-sm font-body text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="All">All Channels</option>
                <option value="Push">Push</option>
                <option value="Email">Email</option>
                <option value="SMS">SMS</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left">
              <thead className="bg-surface-subtle/80 border-b border-border">
                <tr className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                  {[
                    "Campaign",
                    "Audience",
                    "Channels",
                    "Scheduled",
                    "Delivered",
                    "Open Rate",
                    "Status",
                    "Actions",
                  ].map((col, i) => (
                    <th
                      key={col}
                      className={`px-2 py-gutter-md whitespace-nowrap ${
                        i === 0 ? "pl-gutter-lg" : ""
                      } ${col === "Actions" ? "pr-gutter-lg text-right" : ""} ${
                        ["Delivered", "Open Rate"].includes(col) ? "text-right" : ""
                      }`}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setDrawerCampaign(c)}
                    className="hover:bg-surface-subtle/70 transition-colors cursor-pointer"
                  >
                    <td className="pl-gutter-lg pr-2 py-2.5">
                      <p className="font-label text-label-md text-on-surface max-w-xs truncate">{c.title}</p>
                      <p className="font-label text-label-sm text-muted-text tabular-nums">{c.id}</p>
                    </td>
                    <td className="px-2 py-2.5 font-body text-body-sm text-on-surface max-w-40 truncate">
                      {c.audience}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">{channelIcons(c.channels)}</td>
                    <td className="px-2 py-2.5 font-body text-body-sm text-muted-text whitespace-nowrap tabular-nums">
                      {c.status === "Draft" ? "—" : c.scheduledAt}
                    </td>
                    <td className="px-2 py-2.5 text-right font-label text-label-sm text-on-surface tabular-nums">
                      {c.delivered > 0 ? c.delivered.toLocaleString("en-IN") : "—"}
                    </td>
                    <td className="px-2 py-2.5 text-right font-body text-body-sm text-primary tabular-nums">
                      {formatDeliveryRate(c.delivered, c.opened)}
                    </td>
                    <td className="px-2 py-2.5 whitespace-nowrap">{statusBadge(c.status)}</td>
                    <td
                      className="pl-2 pr-gutter-lg py-2.5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setDrawerCampaign(c)}
                        className="font-label text-label-sm text-primary hover:underline"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <footer className="px-gutter-lg py-gutter-md border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
            <p className="font-body text-body-sm text-muted-text tabular-nums">
              Showing 1–{filtered.length} of {notificationListTotal.toLocaleString("en-IN")} campaigns
            </p>
          </footer>
        </article>
      </div>

      {drawerCampaign ? (
        <CampaignDrawer campaign={drawerCampaign} onClose={() => setDrawerCampaign(null)} />
      ) : null}

      {toast ? (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 px-gutter-lg py-gutter-md rounded-lg bg-on-surface text-on-primary font-label text-label-md shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </>
  );
}

function CampaignDrawer({
  campaign,
  onClose,
}: {
  campaign: NotificationCampaign;
  onClose: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-label="Close panel backdrop"
        className="fixed inset-0 z-40 bg-on-background/30"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal
        aria-labelledby="notification-drawer-title"
        className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-surface border-l border-border flex flex-col shadow-lg"
      >
        <header className="p-gutter-xl border-b border-border flex items-start justify-between gap-gutter-md">
          <div className="min-w-0">
            <h2 id="notification-drawer-title" className="font-headline text-headline-md text-on-surface">
              Campaign Details
            </h2>
            <p className="font-body text-body-sm text-muted-text mt-0.5 tabular-nums">{campaign.id}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close campaign details"
            className="p-1.5 rounded-sm border border-border text-muted-text hover:text-on-surface"
          >
            <X className="w-4 h-4" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-gutter-xl space-y-gutter-lg">
          <h3 className="font-title text-title-sm text-on-surface">{campaign.title}</h3>
          <div className="flex items-center justify-between p-gutter-md rounded-md bg-surface-subtle border border-border">
            <span className="font-label text-label-md text-muted-text">Status</span>
            {statusBadge(campaign.status)}
          </div>
          <dl className="space-y-3 font-body text-body-sm">
            <Row label="Audience" value={campaign.audience} />
            <Row label="Channels" value={campaign.channels.join(", ")} />
            <Row label="Scheduled for" value={campaign.scheduledAt} />
            <Row label="Sent at" value={campaign.sentAt} />
            <Row label="Created by" value={campaign.createdBy} />
            <Row label="Delivered" value={campaign.delivered > 0 ? String(campaign.delivered) : "—"} />
            <Row label="Opened / clicked" value={campaign.opened > 0 ? String(campaign.opened) : "—"} />
            <Row
              label="Failed deliveries"
              value={campaign.failed > 0 ? String(campaign.failed) : "—"}
              highlight={campaign.failed > 0}
            />
          </dl>
        </div>
      </aside>
    </>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4 border-b border-border pb-2">
      <dt className="text-muted-text">{label}</dt>
      <dd className={`font-label text-label-md text-right ${highlight ? "text-amber-accent" : "text-on-surface"}`}>
        {value}
      </dd>
    </div>
  );
}