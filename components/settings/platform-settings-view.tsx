"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Calculator, Save, Shield } from "lucide-react";
import {
  bookingDefaults,
  bookingStatuses,
  commissionDefaults,
  commissionHistory,
  configActivity,
  featureFlags,
  generalDefaults,
  notificationChannels,
  paymentInfo,
  platformMeta,
  securityDefaults,
  settingsNav,
  type SettingsSectionId,
} from "@/lib/platform-settings-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function sectionId(id: SettingsSectionId) {
  return id;
}

export function PlatformSettingsView() {
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [commissionRate, setCommissionRate] = useState(commissionDefaults.rate);
  const [sampleAmount, setSampleAmount] = useState(commissionDefaults.sampleBookingAmount);
  const [maintenanceOn, setMaintenanceOn] = useState(false);
  const [flags, setFlags] = useState<Map<string, boolean>>(
    () => new Map(featureFlags.map((f) => [f.id, f.defaultOn] as [string, boolean])),
  );
  const [cancellationHours, setCancellationHours] = useState(bookingDefaults.cancellationHours);
  const [general, setGeneral] = useState(generalDefaults);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const earnings = useMemo(() => {
    const platform = Math.round((sampleAmount * commissionRate) / 100);
    return { platform, partner: sampleAmount - platform };
  }, [sampleAmount, commissionRate]);

  function markDirty() {
    setDirty(true);
  }

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  function save() {
    setConfirmOpen(false);
    setDirty(false);
    showToast("Settings saved");
  }

  return (
    <div className="p-gutter-lg lg:p-page-margin max-w-screen-2xl w-full mx-auto space-y-gutter-xl pb-section">
      <header className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-gutter-lg">
        <div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-on-surface">
              Platform Settings
            </h1>
            <Badge variant="success">{platformMeta.environment}</Badge>
            {dirty ? (
              <Badge variant="warning" dot>
                Unsaved Changes
              </Badge>
            ) : null}
          </div>
          <p className="font-body text-body-md text-muted-text mt-gutter-xs max-w-2xl">
            Configure Sportivad platform operations, pricing, availability and application behavior.
          </p>
          <p className="font-label text-label-sm text-muted-text mt-gutter-sm tabular-nums">
            Last updated: {platformMeta.lastUpdated} · Updated by: {platformMeta.updatedBy}
          </p>
        </div>
        <div className="flex flex-wrap gap-gutter-sm shrink-0">
          <Button
            variant="secondary"
            disabled={!dirty}
            onClick={() => {
              setDirty(false);
              showToast("Changes discarded");
            }}
          >
            Discard Changes
          </Button>
          <Button disabled={!dirty} onClick={() => setConfirmOpen(true)}>
            <Save className="w-4 h-4" aria-hidden />
            Save Changes
          </Button>
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-12 gap-gutter-xl items-start">
        <nav
          aria-label="Settings sections"
          className="lg:col-span-3 lg:sticky lg:top-24 bg-surface border border-border rounded-lg p-gutter-md space-y-1"
        >
          <p className="font-label text-label-sm text-muted-text uppercase px-2 pb-gutter-sm">
            Configuration
          </p>
          {settingsNav.map((item) => (
            <a
              key={item.id}
              href={`#${sectionId(item.id)}`}
              className="flex items-center justify-between gap-2 px-gutter-sm py-gutter-sm rounded-sm font-label text-label-md text-muted-text hover:bg-surface-subtle hover:text-on-surface"
            >
              <span>{item.label}</span>
              {item.hint ? (
                <span className="text-label-sm text-primary tabular-nums">{item.hint}</span>
              ) : null}
            </a>
          ))}
        </nav>

        <div className="lg:col-span-9 space-y-gutter-xl">
          <SettingsSection
            id="general"
            title="Platform Information"
            description="Core brand identity, contact endpoints, and default platform locale."
          >
            <FieldGrid
              fields={[
                { label: "Platform Name", key: "platformName" },
                { label: "Platform Tagline", key: "tagline" },
                { label: "Support Email", key: "supportEmail" },
                { label: "Support Phone", key: "supportPhone" },
                { label: "Website URL", key: "websiteUrl" },
                { label: "Default Country", key: "defaultCountry" },
              ]}
              values={general}
              onChange={(key, value) => {
                setGeneral((g) => ({ ...g, [key]: value }));
                markDirty();
              }}
            />
          </SettingsSection>

          <SettingsSection
            id="commission"
            title="Platform Commission"
            description="Configure the commission Sportivad charges on successful online bookings."
            badge="Current: 2.5%"
          >
            <div className="grid md:grid-cols-2 gap-gutter-lg">
              <div className="space-y-gutter-md">
                <label className="font-label text-label-md text-on-surface block">
                  New Platform Commission (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={commissionRate}
                  onChange={(e) => {
                    setCommissionRate(Number(e.target.value));
                    markDirty();
                  }}
                  className="w-full rounded-sm border border-border px-3 py-2 text-body-sm tabular-nums"
                />
                <p className="font-label text-label-sm text-muted-text">
                  Current active rate: {commissionDefaults.rate}%
                </p>
              </div>
              <article className="rounded-lg border border-border bg-surface-subtle/50 p-gutter-lg">
                <p className="flex items-center gap-2 font-label text-label-md text-on-surface mb-gutter-md">
                  <Calculator className="w-4 h-4 text-primary" aria-hidden />
                  Commission Preview Calculator
                  <Badge variant="lime">Live</Badge>
                </p>
                <label className="font-label text-label-sm text-muted-text">Sample Booking Amount (₹)</label>
                <input
                  type="number"
                  value={sampleAmount}
                  onChange={(e) => setSampleAmount(Number(e.target.value))}
                  className="w-full mt-1 rounded-sm border border-border px-3 py-2 text-body-sm tabular-nums mb-gutter-md"
                />
                <dl className="grid grid-cols-2 gap-2 font-body text-body-sm">
                  <div>
                    <dt className="text-muted-text">Platform Commission</dt>
                    <dd className="text-primary font-label tabular-nums">{commissionRate}%</dd>
                  </div>
                  <div>
                    <dt className="text-muted-text">Platform Earnings</dt>
                    <dd className="tabular-nums">₹{earnings.platform.toLocaleString("en-IN")}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-muted-text">Partner Earnings</dt>
                    <dd className="tabular-nums">₹{earnings.partner.toLocaleString("en-IN")}</dd>
                  </div>
                </dl>
              </article>
            </div>
            <div className="overflow-x-auto mt-gutter-lg rounded-lg border border-border">
              <table className="w-full min-w-[640px] text-left text-body-sm">
                <thead className="bg-surface-subtle/80 border-b border-border font-label text-label-sm text-muted-text uppercase">
                  <tr>
                    {["Previous Rate", "New Rate", "Changed By", "Effective Date", "Updated At"].map(
                      (h) => (
                        <th key={h} className="px-3 py-gutter-md whitespace-nowrap">
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {commissionHistory.map((row) => (
                    <tr key={row.updatedAt}>
                      <td className="px-3 py-2 tabular-nums">{row.previous}</td>
                      <td className="px-3 py-2 tabular-nums">{row.newRate}</td>
                      <td className="px-3 py-2">{row.changedBy}</td>
                      <td className="px-3 py-2 tabular-nums">{row.effective}</td>
                      <td className="px-3 py-2 text-muted-text tabular-nums whitespace-nowrap">
                        {row.updatedAt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SettingsSection>

          <SettingsSection
            id="maintenance"
            title="Maintenance Mode"
            description="Temporarily restrict customer and partner access during scheduled maintenance."
          >
            <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-gutter-lg">
              <p className="font-label text-label-md">
                Platform Status:{" "}
                <span className={maintenanceOn ? "text-on-amber-bg" : "text-primary"}>
                  {maintenanceOn ? "Maintenance · ON" : "Operational · OFF"}
                </span>
              </p>
              <Button
                variant={maintenanceOn ? "secondary" : "primary"}
                onClick={() => {
                  setMaintenanceOn((v) => !v);
                  markDirty();
                }}
              >
                {maintenanceOn ? "Disable Maintenance" : "Enable Maintenance"}
              </Button>
            </div>
            <div className="grid sm:grid-cols-3 gap-gutter-md font-label text-label-sm">
              {["Customer App", "Partner App", "Public API"].map((app) => (
                <div key={app} className="rounded-md border border-border p-gutter-md bg-surface-subtle/40">
                  <p className="text-muted-text">{app}</p>
                  <p className="text-on-surface mt-0.5">{maintenanceOn ? "Maintenance" : "Available"}</p>
                </div>
              ))}
            </div>
          </SettingsSection>

          <SettingsSection
            id="booking"
            title="Booking Configuration"
            description="Global booking windows, slot rules, and fixed booking lifecycle statuses."
          >
            <div className="grid sm:grid-cols-2 gap-gutter-md">
              <div>
                <label className="font-label text-label-sm text-muted-text">Cancellation Window (hrs)</label>
                <input
                  type="number"
                  value={cancellationHours}
                  onChange={(e) => {
                    setCancellationHours(Number(e.target.value));
                    markDirty();
                  }}
                  className="w-full mt-1 rounded-sm border border-border px-3 py-2 text-body-sm"
                />
              </div>
              <div>
                <p className="font-label text-label-sm text-muted-text">Max Advance Booking</p>
                <p className="font-body text-body-sm mt-1 tabular-nums">{bookingDefaults.maxAdvanceDays} days</p>
              </div>
            </div>
            <p className="font-label text-label-sm text-muted-text mt-gutter-lg mb-2">
              Fixed Booking Statuses (Read-Only)
            </p>
            <div className="flex flex-wrap gap-2">
              {bookingStatuses.map((s) => (
                <Badge key={s} variant="neutral">
                  {s}
                </Badge>
              ))}
            </div>
          </SettingsSection>

          <SettingsSection id="payment" title="Payment Configuration" badge={paymentInfo.provider}>
            <dl className="grid sm:grid-cols-2 gap-gutter-md font-body text-body-sm">
              <div>
                <dt className="text-muted-text">Key ID (Masked)</dt>
                <dd className="font-mono text-label-sm">{paymentInfo.keyId}</dd>
              </div>
              <div>
                <dt className="text-muted-text">Webhook Status</dt>
                <dd>
                  <Badge variant="success" dot>
                    {paymentInfo.webhookStatus}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-muted-text">Last Payment</dt>
                <dd className="tabular-nums">{paymentInfo.lastPayment}</dd>
              </div>
              <div>
                <dt className="text-muted-text">Default Currency</dt>
                <dd>{paymentInfo.currency}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-2 mt-gutter-md">
              {paymentInfo.methods.map((m) => (
                <Badge key={m} variant="primary">
                  {m}
                </Badge>
              ))}
            </div>
            <Button variant="secondary" className="mt-gutter-md text-label-md">
              Test Connection
            </Button>
          </SettingsSection>

          <SettingsSection
            id="app"
            title="Platform Feature Flags"
            description="Enable or disable core Sportivad modules across customer and partner apps."
          >
            <ul className="divide-y divide-border rounded-lg border border-border">
              {featureFlags.map((flag) => {
                const on = flags.get(flag.id) ?? false;
                return (
                  <li key={flag.id} className="flex items-center justify-between gap-gutter-md p-gutter-md">
                    <div>
                      <p className="font-label text-label-md text-on-surface">{flag.label}</p>
                      <p className="font-body text-body-sm text-muted-text">{flag.description}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      onClick={() => {
                        setFlags((prev) => new Map(prev).set(flag.id, !on));
                        markDirty();
                      }}
                      className={`w-11 h-6 rounded-full relative transition-colors ${
                        on ? "bg-secondary" : "bg-border-strong"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 w-5 h-5 rounded-full bg-surface transition-transform ${
                          on ? "left-[22px]" : "left-0.5"
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </SettingsSection>

          <SettingsSection
            id="notifications"
            title="Notification Settings"
            description="Delivery channels for customer and partner alerts."
          >
            <ul className="space-y-gutter-md">
              {notificationChannels.map((ch) => (
                <li
                  key={ch.label}
                  className="flex items-center justify-between gap-gutter-md rounded-lg border border-border p-gutter-md"
                >
                  <div>
                    <p className="font-label text-label-md">{ch.label}</p>
                    <p className="font-body text-body-sm text-muted-text">{ch.detail}</p>
                  </div>
                  <Badge variant={ch.on ? "success" : "neutral"}>{ch.on ? "On" : "Off"}</Badge>
                </li>
              ))}
            </ul>
          </SettingsSection>

          <SettingsSection
            id="security"
            title="Security & Access"
            description="Admin authentication policies and team overview."
          >
            <div className="flex flex-wrap gap-gutter-sm mb-gutter-lg">
              <Button variant="secondary">
                <Shield className="w-4 h-4" aria-hidden />
                Manage Team
              </Button>
              <Link href="#audit" className="font-label text-label-md text-primary hover:underline self-center">
                View Audit Logs
              </Link>
            </div>
            <dl className="grid sm:grid-cols-2 gap-gutter-md font-body text-body-sm">
              <section>
                <dt className="text-muted-text">Admin Session Timeout</dt>
                <dd>{securityDefaults.sessionTimeout}</dd>
              </section>
              <section>
                <dt className="text-muted-text">Two-Factor Auth (2FA)</dt>
                <dd>{securityDefaults.twoFactor}</dd>
              </section>
              <section>
                <dt className="text-muted-text">Login Attempt Limit</dt>
                <dd>{securityDefaults.loginLimit}</dd>
              </section>
              <section>
                <dt className="text-muted-text">Total / Active Admins</dt>
                <dd>{securityDefaults.adminSummary}</dd>
              </section>
            </dl>
          </SettingsSection>

          <SettingsSection id="audit" title="Recent Configuration Activity">
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full min-w-[720px] text-left text-body-sm">
                <thead className="bg-surface-subtle/80 border-b border-border font-label text-label-sm text-muted-text uppercase">
                  <tr>
                    {["Setting", "Previous Value", "New Value", "Updated By", "Updated At"].map((h) => (
                      <th key={h} className="px-3 py-gutter-md whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {configActivity.map((row) => (
                    <tr key={row.at + row.setting}>
                      <td className="px-3 py-2">{row.setting}</td>
                      <td className="px-3 py-2">{row.previous}</td>
                      <td className="px-3 py-2">{row.next}</td>
                      <td className="px-3 py-2">{row.by}</td>
                      <td className="px-3 py-2 text-muted-text tabular-nums whitespace-nowrap">{row.at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SettingsSection>
        </div>
      </div>

      {toast ? (
        <p
          role="status"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md shadow-lg"
        >
          {toast}
        </p>
      ) : null}

      {confirmOpen ? (
        <>
          <div className="fixed inset-0 bg-on-background/40 z-40" aria-hidden onClick={() => setConfirmOpen(false)} />
          <div
            role="dialog"
            aria-modal
            className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg"
          >
            <div className="w-full max-w-md bg-surface border border-border rounded-lg p-gutter-xl shadow-xl">
              <h2 className="font-headline text-headline-md">Confirm Configuration Update</h2>
              <p className="font-body text-body-sm text-muted-text mt-1">
                Review changes before applying to Production.
              </p>
              <dl className="mt-gutter-md space-y-2 font-body text-body-sm">
                <div>
                  <dt className="text-muted-text">Admin</dt>
                  <dd>{platformMeta.updatedBy}</dd>
                </div>
                <div>
                  <dt className="text-muted-text">Setting</dt>
                  <dd>Platform Settings</dd>
                </div>
                <div>
                  <dt className="text-muted-text">Change</dt>
                  <dd className="tabular-nums">
                    {commissionDefaults.rate}% → {commissionRate}%
                  </dd>
                </div>
              </dl>
              <div className="flex justify-end gap-2 mt-gutter-lg">
                <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={save}>Confirm & Apply</Button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

function SettingsSection({
  id,
  title,
  description,
  badge,
  children,
}: {
  id: SettingsSectionId | "audit";
  title: string;
  description?: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 bg-surface border border-border rounded-lg p-gutter-xl space-y-gutter-lg"
    >
      <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
        <div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
            {badge ? (
              <Badge variant="success" dot>
                {badge}
              </Badge>
            ) : null}
          </div>
          {description ? (
            <p className="font-body text-body-sm text-muted-text mt-0.5">{description}</p>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  );
}

function FieldGrid({
  fields,
  values,
  onChange,
}: {
  fields: { label: string; key: keyof typeof generalDefaults }[];
  values: typeof generalDefaults;
  onChange: (key: keyof typeof generalDefaults, value: string) => void;
}) {
  return (
    <div className="grid sm:grid-cols-2 gap-gutter-md">
      {fields.map((field) => (
        <label key={field.key} className="block">
          <span className="font-label text-label-sm text-muted-text">{field.label}</span>
          <input
            type="text"
            value={values[field.key]}
            onChange={(e) => onChange(field.key, e.target.value)}
            className="w-full mt-1 rounded-sm border border-border px-3 py-2 text-body-sm"
          />
        </label>
      ))}
    </div>
  );
}
