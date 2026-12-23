"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Copy,
  Image as ImageIcon,
  Lock,
  MoreHorizontal,
  Paperclip,
  Send,
} from "lucide-react";
import {
  cannedResponses,
  supportAgents,
  type TicketDetail,
} from "@/lib/ticket-detail-data";
import { formatRupee } from "@/lib/coupons-data";
import type { TicketPriority, TicketStatus } from "@/lib/support-tickets-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
          Waiting for Response
        </Badge>
      );
    case "Resolved":
      return <Badge variant="neutral">Resolved</Badge>;
    default:
      return <Badge variant="neutral">Closed</Badge>;
  }
}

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

export function TicketDetailView({ detail }: { detail: TicketDetail }) {
  const { ticket } = detail;
  const [reply, setReply] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [priorityOpen, setPriorityOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [agent, setAgent] = useState(ticket.assignedAgent);
  const [priority, setPriority] = useState<TicketPriority>(ticket.priority);
  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [resolution, setResolution] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl mx-auto space-y-gutter-xl pb-section">
      <Link
        href="/support"
        className="inline-flex items-center gap-gutter-sm font-label text-label-lg text-muted-text hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden />
        Back to All Tickets
      </Link>

      <section className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-gutter-xl border-b border-border space-y-gutter-lg">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-gutter-lg">
            <div className="min-w-0">
              <p className="font-label text-label-lg text-primary tabular-nums">{ticket.id}</p>
              <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface mt-0.5">
                {ticket.subject}
              </h1>
              <div className="flex flex-wrap items-center gap-gutter-sm mt-gutter-sm">
                {statusBadge(status)}
                {priorityBadge(priority)}
                <span className="font-body text-body-sm text-muted-text">
                  Category: <span className="text-on-surface">{ticket.category}</span>
                </span>
              </div>
              <p className="font-body text-body-sm text-muted-text mt-gutter-sm">{detail.createdLabel}</p>
            </div>
            <div className="flex flex-wrap gap-gutter-sm shrink-0">
              <Button variant="secondary" className="text-label-md" onClick={() => setAssignOpen(true)}>
                Assign Agent
              </Button>
              <Button variant="secondary" className="text-label-md" onClick={() => setPriorityOpen(true)}>
                Change Priority
              </Button>
              <Button variant="secondary" className="text-label-md" onClick={() => setStatusOpen(true)}>
                Change Status
              </Button>
              <div className="relative">
                <Button
                  variant="secondary"
                  className="text-label-md px-2.5"
                  onClick={() => setMoreOpen((v) => !v)}
                >
                  <MoreHorizontal className="w-4 h-4" aria-hidden />
                </Button>
                {moreOpen ? (
                  <div className="absolute right-0 top-full mt-1 z-20 min-w-[160px] bg-surface border border-border rounded-md shadow-lg py-1">
                    <button
                      type="button"
                      className="w-full px-gutter-md py-gutter-sm text-left font-label text-label-md hover:bg-surface-subtle flex items-center gap-2"
                      onClick={() => {
                        void navigator.clipboard.writeText(ticket.id);
                        showToast(`Copied ${ticket.id}`);
                        setMoreOpen(false);
                      }}
                    >
                      <Copy className="w-4 h-4" aria-hidden />
                      Copy Ticket ID
                    </button>
                  </div>
                ) : null}
              </div>
              <Button onClick={() => setResolveOpen(true)}>Resolve Ticket</Button>
            </div>
          </div>
        </div>

        <div className="lg:grid lg:grid-cols-3 lg:divide-x divide-border">
          <div className="lg:col-span-2 space-y-gutter-xl p-gutter-xl">
            <section aria-labelledby="conversation-heading">
              <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-lg">
                <div>
                  <h2 id="conversation-heading" className="font-headline text-headline-md text-on-surface">
                    Conversation
                  </h2>
                  <p className="font-body text-body-sm text-muted-text mt-0.5">
                    Messages between the requester and Sportivad Support.
                  </p>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 font-label text-label-sm text-muted-text tabular-nums">
                  <span className="px-2 py-0.5 rounded-xs bg-surface-subtle border border-border text-on-surface">
                    {detail.messageCount} messages
                  </span>
                  <span>First: {detail.firstMessageDate}</span>
                  <span>Last response: {detail.lastResponseTime}</span>
                </div>
              </div>

              <div className="space-y-gutter-lg">
                {detail.conversation.map((item) => {
                  if (item.kind === "system") {
                    return (
                      <div key={item.id} className="flex justify-center">
                        <span className="px-3 py-1 rounded-full bg-surface-subtle border border-border font-label text-label-sm text-muted-text tabular-nums text-center">
                          {item.body}
                        </span>
                      </div>
                    );
                  }
                  if (item.kind === "internal-note") {
                    return (
                      <div key={item.id} className="flex items-start gap-3">
                        <span className="w-9 h-9 rounded-full bg-amber-bg text-on-amber-bg font-label text-label-sm flex items-center justify-center shrink-0">
                          {item.authorInitials}
                        </span>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-label text-label-md">{item.authorName}</span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-amber-bg text-on-amber-bg font-label text-label-sm">
                              <Lock className="w-3 h-3" aria-hidden />
                              Internal Note — Only visible to admins
                            </span>
                            <span className="font-label text-label-sm text-muted-text tabular-nums">
                              {item.time}
                            </span>
                          </div>
                          <div className="p-3.5 rounded-md bg-amber-bg/40 border border-amber-border">
                            <p className="font-body text-body-sm text-on-surface">{item.body}</p>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  const isAgent = item.role === "Support Agent";
                  return (
                    <div key={item.id} className="flex items-start gap-3">
                      <span
                        className={`w-9 h-9 rounded-full font-label text-label-sm flex items-center justify-center shrink-0 ${
                          isAgent
                            ? "bg-primary text-on-primary"
                            : "bg-surface-subtle border border-border text-on-surface"
                        }`}
                      >
                        {item.authorInitials}
                      </span>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-label text-label-md text-on-surface">{item.authorName}</span>
                          <span
                            className={`px-2 py-0.5 rounded-xs font-label text-label-sm ${
                              isAgent
                                ? "bg-success-bg text-on-success-bg"
                                : "bg-primary-tint text-on-primary-tint"
                            }`}
                          >
                            {item.role}
                          </span>
                          <span className="font-label text-label-sm text-muted-text tabular-nums">
                            {item.time}
                          </span>
                        </div>
                        <div
                          className={`p-3.5 rounded-md border border-border ${
                            isAgent ? "bg-primary-tint/50" : "bg-background"
                          }`}
                        >
                          <p className="font-body text-body-sm text-on-surface">{item.body}</p>
                          {item.attachment ? (
                            <div className="inline-flex items-center gap-3 p-2.5 rounded-sm bg-surface border border-border mt-2.5">
                              <span className="w-9 h-9 rounded-xs bg-primary-tint flex items-center justify-center">
                                <ImageIcon className="w-4 h-4 text-primary" aria-hidden />
                              </span>
                              <div>
                                <p className="font-label text-label-sm text-on-surface">
                                  {item.attachment.name}
                                </p>
                                <p className="font-label text-label-sm text-muted-text">
                                  {item.attachment.meta}
                                </p>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <form
              className="border border-border rounded-lg p-gutter-lg space-y-gutter-md"
              onSubmit={(e) => {
                e.preventDefault();
                if (!reply.trim()) return;
                showToast("Reply sent");
                setReply("");
              }}
            >
              <label htmlFor="ticket-reply" className="font-label text-label-md text-on-surface block">
                Customer Reply
              </label>
              <select
                className="w-full sm:w-auto rounded-sm border border-border px-3 py-2 text-body-sm mb-2"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) setReply(e.target.value);
                }}
              >
                <option value="">Canned Responses...</option>
                {cannedResponses.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <textarea
                id="ticket-reply"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                rows={4}
                className="w-full rounded-sm border border-border px-3 py-2 text-body-sm resize-y min-h-[100px] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder="Write a reply to the customer..."
              />
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex gap-2">
                  <Button type="button" variant="secondary" className="text-label-sm py-1.5">
                    <ImageIcon className="w-4 h-4" aria-hidden />
                    Image
                  </Button>
                  <Button type="button" variant="secondary" className="text-label-sm py-1.5">
                    <Paperclip className="w-4 h-4" aria-hidden />
                    Attach File
                  </Button>
                </div>
                <Button type="submit" disabled={!reply.trim()}>
                  <Send className="w-4 h-4" aria-hidden />
                  Send Reply
                </Button>
              </div>
            </form>

            <section aria-labelledby="activity-heading">
              <h2 id="activity-heading" className="font-headline text-headline-md text-on-surface mb-gutter-md">
                Ticket Activity
                <span className="ml-2 font-label text-label-sm text-muted-text">
                  {detail.activity.length} events
                </span>
              </h2>
              <ul className="space-y-gutter-md">
                {detail.activity.map((ev) => (
                  <li key={`${ev.title}-${ev.time}`} className="font-body text-body-sm text-muted-text">
                    <span className="text-on-surface">{ev.title}</span> · {ev.actor} · {ev.time}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="p-gutter-xl space-y-gutter-xl bg-surface-subtle/30">
            <SidebarCard title="Requester" subtitle="Customer">
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-lg bg-primary-tint text-primary font-headline flex items-center justify-center">
                  {detail.requester.initials}
                </span>
                <div>
                  <p className="font-label text-label-lg">{detail.requester.name}</p>
                  <Badge variant="success" dot>
                    {detail.requester.accountStatus}
                  </Badge>
                </div>
              </div>
              <dl className="mt-gutter-md space-y-2 font-body text-body-sm">
                <Row label="Customer ID" value={detail.requester.customerId} link={`/customers/${detail.requester.customerId}`} />
                <Row label="Phone" value={detail.requester.phone} />
                <Row label="Email" value={detail.requester.email} />
                <Row label="Location" value={detail.requester.location} />
                <Row label="Account Status" value={detail.requester.accountStatus} />
                <Row label="Registered" value={detail.requester.registered} />
              </dl>
              <Link
                href={`/customers/${detail.requester.customerId}`}
                className="inline-block mt-gutter-md font-label text-label-sm text-primary hover:underline"
              >
                View Customer Profile
              </Link>
            </SidebarCard>

            <SidebarCard title="Ticket Properties">
              <dl className="space-y-2 font-body text-body-sm">
                <Row label="Ticket ID" value={ticket.id} />
                <Row label="Category" value={ticket.category} />
                <Row label="Priority" value={priority} />
                <Row label="Status" value={status} />
                <Row label="Assigned Agent" value={agent} />
                <Row label="Created Date" value={ticket.createdAt} />
                <Row label="Last Updated" value={detail.lastUpdated} />
              </dl>
            </SidebarCard>

            {detail.relatedBooking ? (
              <SidebarCard title="Related Booking">
                <dl className="space-y-2 font-body text-body-sm">
                  <Row label="Booking ID" value={detail.relatedBooking.id} />
                  <Row label="Listing" value={detail.relatedBooking.listing} />
                  <Row label="Booking Date" value={detail.relatedBooking.date} />
                  <Row label="Booking Time" value={detail.relatedBooking.time} />
                  <Row label="Booking Amount" value={formatRupee(detail.relatedBooking.amount)} />
                  <Row label="Booking Status" value={detail.relatedBooking.bookingStatus} />
                  <Row label="Payment Status" value={detail.relatedBooking.paymentStatus} />
                </dl>
                <Link
                  href="/bookings/SPT-10284"
                  className="inline-block mt-gutter-md font-label text-label-sm text-primary hover:underline"
                >
                  View Booking Details
                </Link>
              </SidebarCard>
            ) : null}

            {detail.relatedPayment ? (
              <SidebarCard title="Related Payment">
                <div className="mb-gutter-md">
                  <Badge variant="success">{detail.relatedPayment.status}</Badge>
                </div>
                <dl className="space-y-2 font-body text-body-sm">
                  <Row label="Transaction ID" value={detail.relatedPayment.txnId} />
                  <Row label="Razorpay Payment ID" value={detail.relatedPayment.razorpayPaymentId} />
                  <Row label="Razorpay Order ID" value={detail.relatedPayment.razorpayOrderId} />
                  <Row label="Amount" value={formatRupee(detail.relatedPayment.amount)} />
                  <Row label="Payment Method" value={detail.relatedPayment.method} />
                </dl>
                <Link
                  href="/payments"
                  className="inline-block mt-gutter-md font-label text-label-sm text-primary hover:underline"
                >
                  View Payment Details
                </Link>
              </SidebarCard>
            ) : null}
          </aside>
        </div>
      </section>

      {toast ? (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md shadow-lg"
        >
          {toast}
        </div>
      ) : null}

      {assignOpen ? (
        <Modal title="Assign Agent" meta={`Current: ${agent}`} onClose={() => setAssignOpen(false)}>
          <label className="font-label text-label-md block mb-1">Select Agent</label>
          <select
            value={agent}
            onChange={(e) => setAgent(e.target.value)}
            className="w-full border border-border rounded-sm px-3 py-2 text-body-sm mb-gutter-lg"
          >
            {supportAgents.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAssignOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setAssignOpen(false);
                showToast(`Assigned to ${agent}`);
              }}
            >
              Confirm Assignment
            </Button>
          </div>
        </Modal>
      ) : null}

      {priorityOpen ? (
        <Modal title="Change Priority" meta={`${ticket.id} · ${ticket.subject}`} onClose={() => setPriorityOpen(false)}>
          <p className="font-label text-label-md mb-2">Priority Level</p>
          <div className="grid grid-cols-2 gap-2 mb-gutter-lg">
            {(["Urgent", "High", "Medium", "Low"] as TicketPriority[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={`px-3 py-2 rounded-sm border font-label text-label-md ${
                  priority === p ? "border-primary bg-primary-tint text-primary" : "border-border"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setPriorityOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => { setPriorityOpen(false); showToast(`Priority: ${priority}`); }}>
              Update Priority
            </Button>
          </div>
        </Modal>
      ) : null}

      {statusOpen ? (
        <Modal title="Change Status" meta={`${ticket.id} · ${ticket.subject}`} onClose={() => setStatusOpen(false)}>
          <p className="font-label text-label-md mb-2">Ticket Status</p>
          <div className="space-y-2 mb-gutter-lg">
            {(
              ["Open", "In Progress", "Waiting for Response", "Resolved", "Closed"] as TicketStatus[]
            ).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`w-full text-left px-3 py-2 rounded-sm border font-label text-label-md ${
                  status === s ? "border-primary bg-primary-tint text-primary" : "border-border"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setStatusOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => { setStatusOpen(false); showToast(`Status: ${status}`); }}>
              Update Status
            </Button>
          </div>
        </Modal>
      ) : null}

      {resolveOpen ? (
        <Modal title="Resolve Ticket" meta={`${ticket.id} · ${ticket.subject}`} onClose={() => setResolveOpen(false)}>
          <p className="font-body text-body-sm text-muted-text mb-gutter-md">
            Marking this ticket as resolved will notify {detail.requester.name} and close the active ticket.
          </p>
          <label className="font-label text-label-md block mb-1">Resolution Summary (Optional)</label>
          <textarea
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            rows={3}
            className="w-full border border-border rounded-sm px-3 py-2 text-body-sm mb-gutter-lg resize-y"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setResolveOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setStatus("Resolved");
                setResolveOpen(false);
                showToast("Ticket resolved");
              }}
            >
              Confirm Resolve
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

function SidebarCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <article className="bg-surface border border-border rounded-lg p-gutter-lg">
      <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
      {subtitle ? (
        <p className="font-label text-label-sm text-muted-text">{subtitle}</p>
      ) : null}
      <div className="mt-gutter-md">{children}</div>
    </article>
  );
}

function Row({ label, value, link }: { label: string; value: string; link?: string }) {
  return (
    <p>
      <span className="text-muted-text">{label}</span>
      <br />
      {link ? (
        <Link href={link} className="text-primary font-label text-label-sm hover:underline tabular-nums">
          {value}
        </Link>
      ) : (
        <span className="text-on-surface">{value}</span>
      )}
    </p>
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
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="fixed inset-0 bg-on-background/40 z-40" aria-hidden onClick={onClose} />
      <div role="dialog" aria-modal className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg">
        <div className="w-full max-w-md bg-surface border border-border rounded-lg p-gutter-xl shadow-xl">
          <h2 className="font-headline text-headline-md">{title}</h2>
          <p className="font-body text-body-sm text-muted-text mt-0.5">{meta}</p>
          <div className="mt-gutter-lg">{children}</div>
        </div>
      </div>
    </>
  );
}
