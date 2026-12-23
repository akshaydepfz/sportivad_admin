import {
  BadgeCheck,
  CalendarCheck,
  FilePlus2,
  RotateCcw,
  UserPlus,
} from "lucide-react";
import { platformActivity, topCities } from "@/lib/dashboard-data";

const activityIcons = {
  "badge-check": BadgeCheck,
  "file-plus-2": FilePlus2,
  "calendar-check": CalendarCheck,
  "rotate-ccw": RotateCcw,
  "user-plus": UserPlus,
} as const;

export function InsightsPanels() {
  return (
    <section aria-label="Platform insights" className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
      <article className="bg-surface border border-border rounded-lg p-gutter-xl flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between">
          <h2 className="font-title text-title-sm text-on-surface">Platform Activity</h2>
          <span className="font-label text-label-md text-muted-text">Live feed</span>
        </header>
        <ul className="divide-y divide-border">
          {platformActivity.map((item) => {
            const Icon = activityIcons[item.icon];
            return (
              <li
                key={item.title}
                className="py-gutter-md flex items-start justify-between gap-gutter-md"
              >
                <div className="flex items-start gap-gutter-md">
                  <span
                    className={`w-8 h-8 rounded-sm flex items-center justify-center shrink-0 ${
                      item.tone === "amber"
                        ? "bg-amber-bg text-on-amber-bg"
                        : "bg-success-bg text-on-success-bg"
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden />
                  </span>
                  <div>
                    <p className="font-label text-label-lg text-on-surface">{item.title}</p>
                    <p className="font-body text-body-sm text-muted-text">{item.description}</p>
                  </div>
                </div>
                <span className="font-label text-label-md text-muted-text whitespace-nowrap tabular-nums">
                  {item.time}
                </span>
              </li>
            );
          })}
        </ul>
      </article>

      <article className="bg-surface border border-border rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
        <header>
          <h2 className="font-title text-title-sm text-on-surface">Top Performing Cities</h2>
          <p className="font-body text-body-sm text-muted-text mt-0.5">
            Revenue by city this month.
          </p>
        </header>
        <ul className="space-y-gutter-lg">
          {topCities.map((row) => (
            <li key={row.city}>
              <div className="flex items-center justify-between gap-gutter-md mb-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">{row.city}</span>
                <span className="font-label text-label-lg text-on-surface tabular-nums">
                  {row.revenue}
                </span>
              </div>
              <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                <div className={`h-full bg-accent-lime rounded-full ${row.width}`} />
              </div>
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}