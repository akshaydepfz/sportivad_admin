"use client";

import {
  Check,
  MessageSquareWarning,
  X,
} from "lucide-react";
import type { Partner } from "@/lib/partners-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function statusBadgeVariant(status: Partner["status"]) {
  switch (status) {
    case "Approved":
      return "success" as const;
    case "Rejected":
      return "error" as const;
    case "Suspended":
      return "neutral" as const;
    default:
      return "warning" as const;
  }
}

export function PartnerDrawer({
  partner,
  open,
  onClose,
}: {
  partner: Partner | null;
  open: boolean;
  onClose: () => void;
}) {
  if (!partner) return null;

  const showReviewActions =
    partner.status === "Under Review" || partner.status === "Suspended";

  return (
    <>
      <button
        type="button"
        aria-label="Close review panel backdrop"
        className={`fixed inset-0 bg-on-background/40 z-40 transition-opacity ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      <aside
        aria-label="Partner Application Review"
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-surface border-l border-border flex flex-col transform transition-transform duration-(--duration-surface-enter) ease-(--ease-surface-enter) ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="px-gutter-xl py-gutter-lg border-b border-border flex items-start justify-between gap-gutter-md shrink-0">
          <div className="flex items-center gap-gutter-md min-w-0">
            <span className="w-12 h-12 rounded-md bg-primary-tint text-primary font-headline text-headline-md flex items-center justify-center shrink-0">
              {partner.initials}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-on-surface">{partner.name}</h2>
                <Badge variant={statusBadgeVariant(partner.status)} dot={partner.status !== "Approved"}>
                  {partner.status}
                </Badge>
              </div>
              <p className="font-body text-body-sm text-muted-text mt-0.5 tabular-nums truncate">
                {partner.id} · {partner.category} · Submitted {partner.appliedDate}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close review panel"
            onClick={onClose}
            className="p-gutter-sm rounded-sm text-muted-text hover:text-on-surface hover:bg-surface-subtle shrink-0"
          >
            <X className="w-5 h-5" aria-hidden />
          </button>
        </header>

        {showReviewActions ? (
          <div className="px-gutter-xl py-gutter-md bg-background border-b border-border flex flex-wrap items-center gap-gutter-sm shrink-0">
            <Button variant="primary">
              <Check className="w-4 h-4 text-accent-lime" aria-hidden />
              Approve Partner
            </Button>
            <Button variant="secondary" className="text-label-lg py-gutter-sm">
              <MessageSquareWarning className="w-4 h-4 text-amber-accent" aria-hidden />
              Request Changes
            </Button>
            <Button
              variant="secondary"
              className="text-label-lg py-gutter-sm text-danger-accent hover:bg-danger-bg"
            >
              <X className="w-4 h-4" aria-hidden />
              Reject Application
            </Button>
          </div>
        ) : null}

        <div className="flex-1 min-h-0 overflow-y-auto p-gutter-xl space-y-section">
          <section aria-label="Business information" className="space-y-gutter-md">
            <h3 className="font-title text-title-sm text-on-surface">Business Information</h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md p-gutter-lg rounded-md bg-background border border-border">
              <Detail label="Legal Business Name" value={partner.legalName} />
              <Detail label="Brand Name" value={partner.name} />
              <Detail label="GSTIN" value={partner.gstin ?? "—"} mono />
              <Detail label="Business Category" value={partner.category} />
              <Detail label="Business Email" value={partner.email} />
              <Detail label="Phone Number" value={partner.phone} mono />
              <Detail
                label="Business Address"
                value={
                  partner.address ??
                  `${partner.city}, ${partner.state}`
                }
                className="sm:col-span-2"
              />
            </dl>
          </section>

          {partner.kyc && partner.kyc.length > 0 ? (
            <section aria-label="KYC verification" className="space-y-gutter-md">
              <h3 className="font-title text-title-sm text-on-surface">KYC Verification</h3>
              <div className="grid grid-cols-1 gap-gutter-md">
                {partner.kyc.map((doc) => (
                  <KycDocCard key={doc.id} doc={doc} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </aside>
    </>
  );
}

function Detail({
  label,
  value,
  mono,
  className = "",
}: {
  label: string;
  value: string;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="font-label text-label-md text-muted-text">{label}</dt>
      <dd
        className={`font-label text-label-lg text-on-surface mt-0.5 ${mono ? "tabular-nums" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}

function KycDocCard({
  doc,
}: {
  doc: NonNullable<Partner["kyc"]>[number];
}) {
  return (
    <div className="p-gutter-md rounded-md border border-border bg-surface flex flex-col sm:flex-row sm:items-center gap-gutter-md">
      <div className="flex items-start gap-gutter-md flex-1 min-w-0">
        <span className="w-10 h-10 rounded-sm bg-surface-subtle border border-border flex items-center justify-center font-label text-label-sm text-muted-text shrink-0">
          {doc.type}
        </span>
        <div className="min-w-0">
          <p className="font-label text-label-lg text-on-surface">{doc.title}</p>
          <p className="font-label text-label-md text-muted-text">{doc.subtitle}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-gutter-sm sm:justify-end">
        <span
          className={`px-2 py-0.5 rounded-xs font-label text-label-md ${
            doc.status === "Verified"
              ? "bg-success-bg text-on-success-bg"
              : "bg-amber-bg text-on-amber-bg"
          }`}
        >
          {doc.status}
        </span>
        <Button variant="secondary" className="py-1 text-label-md">
          View Document
        </Button>
        {doc.status === "Pending" ? (
          <>
            <button
              type="button"
              aria-label={`Approve ${doc.title}`}
              className="p-1.5 rounded-sm bg-success-bg text-primary hover:bg-primary hover:text-on-primary"
            >
              <Check className="w-3.5 h-3.5" aria-hidden />
            </button>
            <button
              type="button"
              aria-label={`Reject ${doc.title}`}
              className="p-1.5 rounded-sm bg-danger-bg text-danger-accent hover:bg-danger-accent hover:text-on-primary"
            >
              <X className="w-3.5 h-3.5" aria-hidden />
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}