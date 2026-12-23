import { ChevronDown } from "lucide-react";
import { headerNotifications } from "@/lib/dashboard-data";

export function NotificationStrip() {
  return (
    <div className="hidden lg:block border-b border-border bg-surface-subtle/50 px-page-margin py-gutter-sm">
      <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="font-label text-label-md text-muted-text">Dec 1 – Dec 23, 2026</span>
          <button
            type="button"
            className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
          >
            3 New <ChevronDown className="w-3 h-3" aria-hidden />
          </button>
        </div>
        <ul className="flex flex-col xl:flex-row gap-gutter-md xl:gap-gutter-lg text-body-sm text-muted-text">
          {headerNotifications.map((n) => (
            <li key={n.title} className="max-w-sm">
              <span className="text-on-surface font-label text-label-md">{n.title}</span>{" "}
              <span className="tabular-nums">{n.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}