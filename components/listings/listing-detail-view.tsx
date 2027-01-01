"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ArrowLeft, ExternalLink, MapPin } from "lucide-react";
import { DetailTabBar, type DetailTabItem } from "@/components/admin/detail-tab-bar";
import type { ListingDetail, ListingDetailTab } from "@/lib/listing-detail-data";
import { ListingCoverImage } from "@/components/listings/listing-cover-image";
import { displayListingId } from "@/lib/listings/map-from-api";
import { displayPartnerId } from "@/lib/partners/map-from-api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const listingTabs: DetailTabItem<ListingDetailTab>[] = [
  { id: "overview", label: "Overview" },
  { id: "details", label: "Details" },
  { id: "facilities", label: "Facilities" },
  { id: "pricing", label: "Pricing" },
  { id: "media", label: "Media" },
  { id: "location", label: "Location" },
  { id: "partner", label: "Partner" },
  { id: "history", label: "History" },
];

function statusBadge(status: ListingDetail["listing"]["status"]) {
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

function aboutSectionTitle(type: ListingDetail["listing"]["type"]): string {
  switch (type) {
    case "Event":
      return "About This Event";
    case "Adventure":
      return "About This Adventure";
    default:
      return "About This Venue";
  }
}

export function ListingDetailView({
  detail,
  source = "mock",
}: {
  detail: ListingDetail;
  source?: "api" | "mock";
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ListingDetailTab>("overview");
  const [rejectOpen, setRejectOpen] = useState(false);
  const [changesOpen, setChangesOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [changeMessage, setChangeMessage] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const { listing } = detail;

  const canModerate = listing.status === "Under Review";

  async function postModeration(path: string, body?: Record<string, string>) {
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/admin/listings/${encodeURIComponent(listing.id)}${path}`, {
        method: "POST",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        throw new Error(payload?.error ?? "Action failed");
      }
      setRejectOpen(false);
      setChangesOpen(false);
      setRejectReason("");
      setChangeMessage("");
      router.refresh();
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Action failed");
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl mx-auto space-y-gutter-xl pb-section">
      <Link
        href="/listings"
        className="inline-flex items-center gap-gutter-sm font-label text-label-lg text-muted-text hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden />
        Back to All Listings
      </Link>

      {source === "mock" ? (
        <p className="font-label text-label-sm text-amber-accent">
          Showing mock detail — sign in with a configured API to load live listing data.
        </p>
      ) : null}

      <section className="bg-surface border border-border rounded-lg overflow-hidden">
        <div className="p-gutter-xl border-b border-border flex flex-col lg:flex-row gap-gutter-xl">
          <ListingCoverImage
            src={listing.thumbnail}
            alt=""
            className="w-full lg:w-40 h-32 lg:h-28 rounded-md"
          />
          <div className="flex-1 min-w-0 space-y-gutter-md">
            <div className="flex flex-wrap items-start justify-between gap-gutter-md">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
                    {listing.title}
                  </h1>
                  {statusBadge(listing.status)}
                </div>
                <p className="font-label text-label-lg text-primary tabular-nums mt-0.5" title={listing.id}>
                  {displayListingId(listing.id)}
                </p>
                <p className="font-body text-body-sm text-muted-text mt-gutter-xs">
                  {listing.type} · {listing.category} · Submitted {detail.submittedDate}
                </p>
                <p className="font-body text-body-sm text-on-surface mt-1">
                  {listing.city}, {detail.state}
                </p>
              </div>
              {canModerate ? (
                <div className="flex flex-wrap gap-gutter-sm shrink-0">
                  <Button
                    type="button"
                    variant="secondary"
                    className="text-danger-accent border-danger-accent/40"
                    disabled={actionLoading}
                    onClick={() => {
                      setActionError(null);
                      setRejectOpen(true);
                    }}
                  >
                    Reject
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={actionLoading}
                    onClick={() => {
                      setActionError(null);
                      setChangesOpen(true);
                    }}
                  >
                    Request Changes
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    disabled={actionLoading}
                    onClick={() => void postModeration("/approve")}
                  >
                    <span className="text-accent-lime">✓</span>
                    {actionLoading ? "Publishing…" : "Approve & Publish"}
                  </Button>
                </div>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-gutter-lg text-body-sm">
              <Meta label="Partner" value={listing.partnerName} />
              <Meta label="Location" value={`${listing.city}, ${detail.state}`} />
              <Meta
                label="Rating"
                value={
                  <>
                    {detail.ratingLabel}{" "}
                    <span className="text-muted-text">({detail.reviewCount} reviews)</span>
                  </>
                }
              />
              <Meta label="Visibility" value={detail.visibility} highlight />
            </div>
          </div>
        </div>

        <div className="lg:grid lg:grid-cols-3 lg:divide-x divide-border">
          <div className="lg:col-span-2 min-w-0">
            <DetailTabBar
              tabs={listingTabs}
              activeTab={activeTab}
              onChange={setActiveTab}
              ariaLabel="Listing sections"
              layout="narrow"
            />

            <div className="p-gutter-lg sm:p-gutter-xl">
              {activeTab === "overview" ? <OverviewPanel detail={detail} /> : null}
              {activeTab === "details" ? <DetailsPanel detail={detail} /> : null}
              {activeTab === "facilities" ? <FacilitiesPanel detail={detail} /> : null}
              {activeTab === "pricing" ? <PricingPanel detail={detail} /> : null}
              {activeTab === "media" ? <MediaPanel detail={detail} /> : null}
              {activeTab === "location" ? <LocationPanel detail={detail} /> : null}
              {activeTab === "partner" ? <PartnerPanel detail={detail} /> : null}
              {activeTab === "history" ? <HistoryPanel detail={detail} /> : null}
            </div>
          </div>

          <aside className="p-gutter-xl bg-background lg:min-h-[320px] space-y-gutter-lg">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Moderation</h2>
              <p className="font-body text-body-sm text-muted-text mt-gutter-xs">
                Assigned to {detail.moderatorName}
              </p>
            </div>
            {canModerate ? (
              <div className="flex flex-col gap-gutter-sm">
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full justify-center text-danger-accent"
                  disabled={actionLoading}
                  onClick={() => {
                    setActionError(null);
                    setRejectOpen(true);
                  }}
                >
                  Reject
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full justify-center"
                  disabled={actionLoading}
                  onClick={() => {
                    setActionError(null);
                    setChangesOpen(true);
                  }}
                >
                  Request Changes
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  className="w-full justify-center"
                  disabled={actionLoading}
                  onClick={() => void postModeration("/approve")}
                >
                  {actionLoading ? "Publishing…" : "Approve & Publish"}
                </Button>
              </div>
            ) : (
              <p className="font-body text-body-sm text-muted-text">
                No moderation actions — listing is not under review.
              </p>
            )}
            <label className="block space-y-gutter-xs">
              <span className="font-label text-label-md text-muted-text">Internal notes</span>
              <textarea
                rows={4}
                placeholder="e.g., Venue safety certificate or pricing breakdown is incomplete…"
                className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>
          </aside>
        </div>
      </section>

      {actionError ? (
        <p className="font-body text-body-sm text-danger-accent" role="alert">
          {actionError}
        </p>
      ) : null}

      {rejectOpen ? (
        <ModerationDialog
          title="Reject listing"
          description={`Reject ${listing.title}? The partner will see your reason in the partner app.`}
          fieldLabel="Rejection reason"
          fieldValue={rejectReason}
          confirmLabel={actionLoading ? "Rejecting…" : "Confirm rejection"}
          loading={actionLoading}
          onFieldChange={setRejectReason}
          onCancel={() => {
            if (actionLoading) return;
            setRejectOpen(false);
            setRejectReason("");
          }}
          onConfirm={() => void postModeration("/reject", { reason: rejectReason })}
        />
      ) : null}

      {changesOpen ? (
        <ModerationDialog
          title="Request changes"
          description={`Send ${listing.partnerName} feedback. The listing will move to rejected so they can fix and resubmit.`}
          fieldLabel="What should the partner update?"
          fieldValue={changeMessage}
          confirmLabel={actionLoading ? "Sending…" : "Send change request"}
          loading={actionLoading}
          onFieldChange={setChangeMessage}
          onCancel={() => {
            if (actionLoading) return;
            setChangesOpen(false);
            setChangeMessage("");
          }}
          onConfirm={() => void postModeration("/request-changes", { message: changeMessage })}
        />
      ) : null}
    </div>
  );
}

function ModerationDialog({
  title,
  description,
  fieldLabel,
  fieldValue,
  confirmLabel,
  loading,
  onFieldChange,
  onCancel,
  onConfirm,
}: {
  title: string;
  description: string;
  fieldLabel: string;
  fieldValue: string;
  confirmLabel: string;
  loading: boolean;
  onFieldChange: (v: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-on-background/50"
      role="dialog"
      aria-modal="true"
    >
      <article className="w-full max-w-md bg-surface border border-border rounded-lg shadow-lg p-gutter-xl space-y-gutter-md">
        <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
        <p className="font-body text-body-sm text-muted-text">{description}</p>
        <label className="block">
          <span className="font-label text-label-md text-muted-text">{fieldLabel}</span>
          <textarea
            value={fieldValue}
            onChange={(e) => onFieldChange(e.target.value)}
            rows={4}
            className="mt-gutter-xs w-full rounded-sm border border-border bg-background px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </label>
        <div className="flex flex-wrap justify-end gap-gutter-sm pt-gutter-sm">
          <Button type="button" variant="secondary" disabled={loading} onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="text-danger-accent border-danger-accent/40"
            disabled={loading || !fieldValue.trim()}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </article>
    </div>
  );
}

function Meta({
  label,
  value,
  highlight,
}: {
  label: string;
  value: ReactNode;
  highlight?: boolean;
}) {
  return (
    <div>
      <span className="font-label text-label-sm text-muted-text">{label}: </span>
      <span
        className={`font-body text-body-sm ${highlight ? "text-on-amber-bg font-medium" : "text-on-surface"}`}
      >
        {value}
      </span>
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-headline text-headline-md text-on-surface mb-gutter-md">{children}</h2>;
}

function DlGrid({ items }: { items: { term: string; value: ReactNode }[] }) {
  return (
    <dl className="grid sm:grid-cols-2 gap-gutter-md">
      {items.map((item) => (
        <div key={item.term}>
          <dt className="font-label text-label-md text-muted-text">{item.term}</dt>
          <dd className="font-body text-body-md text-on-surface mt-0.5">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function OverviewPanel({ detail }: { detail: ListingDetail }) {
  const { listing } = detail;
  return (
    <div className="space-y-gutter-xl">
      <article>
        <SectionTitle>{aboutSectionTitle(listing.type)}</SectionTitle>
        <p className="font-body text-body-md text-on-surface">{detail.about}</p>
        <DlGrid
          items={[
            { term: "Listing Type", value: listing.type },
            { term: "Category", value: listing.category },
            { term: "Sports Supported", value: detail.sportsSupported },
            { term: "Capacity", value: detail.capacity },
            { term: "Operating Hours", value: detail.operatingHours },
            { term: "Booking Type", value: detail.bookingType },
          ]}
        />
      </article>
      <article className="pt-gutter-lg border-t border-border">
        <SectionTitle>Listing Information</SectionTitle>
        <DlGrid
          items={[
            {
              term: "Listing ID",
              value: (
                <span title={listing.id} className="tabular-nums">
                  {displayListingId(listing.id)}
                </span>
              ),
            },
            {
              term: "Partner ID",
              value: (
                <span title={detail.partnerId} className="tabular-nums">
                  {displayPartnerId(detail.partnerId)}
                </span>
              ),
            },
            { term: "Created Date", value: detail.createdDate },
            { term: "Last Updated", value: detail.lastUpdated },
            { term: "Submitted", value: detail.submittedDate },
            { term: "Current Status", value: listing.status },
            { term: "KYC Required", value: detail.kycRequired ? "Yes" : "No" },
            { term: "Featured Listing", value: listing.featured ? "Yes" : "No" },
          ]}
        />
      </article>
    </div>
  );
}

function DetailsPanel({ detail }: { detail: ListingDetail }) {
  return (
    <article>
      <SectionTitle>Venue Specifications & Guidelines</SectionTitle>
      <DlGrid
        items={[
          { term: "Court Surface", value: detail.courtSurface },
          { term: "Lighting Standard", value: detail.lighting },
          { term: "Footwear Policy", value: detail.footwearPolicy },
          { term: "Age & Coaching Policy", value: detail.agePolicy },
        ]}
      />
    </article>
  );
}

function FacilitiesPanel({ detail }: { detail: ListingDetail }) {
  if (!detail.courts.length && !detail.amenities.length) {
    return (
      <p className="font-body text-body-md text-muted-text">
        No facility details available for this listing yet.
      </p>
    );
  }
  return (
    <div className="space-y-gutter-xl">
      {detail.courts.length > 0 ? (
        <article>
          <SectionTitle>Courts Configuration</SectionTitle>
          <div className="overflow-x-auto border border-border rounded-lg">
            <table className="w-full text-left min-w-[640px]">
              <thead className="bg-surface-subtle border-b border-border">
                <tr>
                  {["Court Name", "Sport", "Court Type", "Price", "Availability", "Status"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-gutter-md py-gutter-sm font-label text-label-md text-muted-text"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {detail.courts.map((court) => (
                  <tr key={court.name}>
                    <td className="px-gutter-md py-gutter-md font-medium text-on-surface">
                      {court.name}
                    </td>
                    <td className="px-gutter-md py-gutter-md text-muted-text">{court.sport}</td>
                    <td className="px-gutter-md py-gutter-md text-muted-text">{court.courtType}</td>
                    <td className="px-gutter-md py-gutter-md text-on-surface tabular-nums font-medium">
                      {court.price}
                    </td>
                    <td className="px-gutter-md py-gutter-md text-muted-text">
                      {court.availability}
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <Badge variant="success">{court.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      ) : null}
      {detail.amenities.length > 0 ? (
        <article>
          <SectionTitle>Amenities</SectionTitle>
          <div className="grid sm:grid-cols-2 gap-gutter-md">
            {detail.amenities.map((a) => (
              <p
                key={a.title}
                className="p-gutter-md rounded-lg border border-border bg-surface-subtle/50"
              >
                <span className="font-label text-label-lg text-on-surface block">{a.title}</span>
                <span className="font-label text-label-md text-primary">{a.status}</span>
                <span className="font-body text-body-sm text-muted-text block mt-1">
                  {a.description}
                </span>
              </p>
            ))}
          </div>
        </article>
      ) : null}
    </div>
  );
}

function PricingPanel({ detail }: { detail: ListingDetail }) {
  return (
    <div className="space-y-gutter-xl">
      <article>
        <SectionTitle>Pricing Structure</SectionTitle>
        <DlGrid
          items={[
            { term: "Base Price", value: detail.basePrice },
            { term: "Service Fee", value: detail.serviceFee },
            { term: "Booking Duration", value: detail.bookingDuration },
            { term: "Advance Booking", value: detail.advanceBooking },
            {
              term: "Cancellation Policy",
              value: detail.cancellationPolicy,
            },
          ]}
        />
      </article>
      {detail.addOns.length > 0 ? (
        <article>
          <SectionTitle>Optional Add-ons</SectionTitle>
          <div className="overflow-x-auto border border-border rounded-lg">
            <table className="w-full text-left min-w-[480px]">
              <thead className="bg-surface-subtle border-b border-border">
                <tr>
                  {["Add-on Item", "Unit", "Price"].map((h) => (
                    <th
                      key={h}
                      className="px-gutter-md py-gutter-sm font-label text-label-md text-muted-text"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {detail.addOns.map((row) => (
                  <tr key={row.item}>
                    <td className="px-gutter-md py-gutter-md text-on-surface">{row.item}</td>
                    <td className="px-gutter-md py-gutter-md text-muted-text">{row.unit}</td>
                    <td className="px-gutter-md py-gutter-md text-on-surface tabular-nums">
                      {row.price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      ) : null}
    </div>
  );
}

function MediaPanel({ detail }: { detail: ListingDetail }) {
  return (
    <article>
      <SectionTitle>Media Gallery ({detail.mediaUrls.length} Photos)</SectionTitle>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-gutter-md">
        {detail.mediaUrls.map((url, i) => (
          <ListingCoverImage
            key={`${url}-${i}`}
            src={url}
            alt={`Listing photo ${i + 1}`}
            className="w-full h-36 rounded-md"
          />
        ))}
      </div>
    </article>
  );
}

function LocationPanel({ detail }: { detail: ListingDetail }) {
  return (
    <article className="space-y-gutter-lg">
      <SectionTitle>Location</SectionTitle>
      <p className="font-body text-body-md text-on-surface flex items-start gap-2">
        <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden />
        {detail.address}
      </p>
      <table className="w-full text-left border border-border rounded-lg overflow-hidden">
        <tbody className="divide-y divide-border">
          <tr>
            <th className="px-gutter-md py-gutter-sm font-label text-label-md text-muted-text bg-surface-subtle w-36">
              Label
            </th>
            <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface">
              {detail.listing.city}
            </td>
          </tr>
          <tr>
            <th className="px-gutter-md py-gutter-sm font-label text-label-md text-muted-text bg-surface-subtle">
              Address
            </th>
            <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface">
              {detail.address}
            </td>
          </tr>
        </tbody>
      </table>
      <div className="h-48 rounded-lg border border-border bg-surface-subtle flex items-center justify-center">
        <span className="font-label text-label-md text-muted-text">Map preview</span>
      </div>
    </article>
  );
}

function PartnerPanel({ detail }: { detail: ListingDetail }) {
  const { listing } = detail;
  return (
    <article className="space-y-gutter-lg">
      <SectionTitle>Partner Information</SectionTitle>
      <DlGrid
        items={[
          { term: "Partner", value: listing.partnerName },
          {
            term: "Partner ID",
            value: (
              <span title={detail.partnerId} className="tabular-nums">
                {displayPartnerId(detail.partnerId)}
              </span>
            ),
          },
          { term: "Contact", value: detail.partnerContact.name },
          { term: "Email", value: detail.partnerContact.email },
          { term: "Phone", value: detail.partnerContact.phone },
        ]}
      />
      <Link
        href={`/partners/${detail.partnerId}`}
        className="inline-flex items-center gap-gutter-sm font-label text-label-md text-primary hover:underline"
      >
        View partner profile
        <ExternalLink className="w-3.5 h-3.5" aria-hidden />
      </Link>
    </article>
  );
}

function HistoryPanel({ detail }: { detail: ListingDetail }) {
  return (
    <article>
      <SectionTitle>Review History</SectionTitle>
      <ul className="space-y-gutter-md border-l-2 border-border ml-2 pl-gutter-lg">
        {detail.history.map((event) => (
          <li key={`${event.title}-${event.time}`} className="relative">
            <span
              className="absolute -left-[calc(0.5rem+1px)] top-1.5 w-2 h-2 rounded-full bg-primary"
              aria-hidden
            />
            <p className="font-label text-label-lg text-on-surface">{event.title}</p>
            <p className="font-body text-body-sm text-muted-text">{event.description}</p>
            <p className="font-body text-body-sm text-muted-text tabular-nums mt-0.5">
              {event.time}
            </p>
          </li>
        ))}
      </ul>
    </article>
  );
}
