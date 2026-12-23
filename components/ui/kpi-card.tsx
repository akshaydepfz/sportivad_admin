import type { KpiCardData } from "@/lib/dashboard-data";

function Sparkline({ stroke, path }: { stroke: string; path: string }) {
  return (
    <svg width="72" height="28" viewBox="0 0 72 28" fill="none" aria-hidden className="shrink-0">
      <path
        d={path}
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KpiCard({ card }: { card: KpiCardData }) {
  const Icon = card.icon;
  const isPending = card.variant === "pending";

  return (
    <article
      className={
        isPending
          ? "bg-amber-surface border border-amber-border rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-md hover:border-amber-accent transition-colors duration-(--duration-state-change)"
          : "bg-surface border border-border rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-md hover:border-border-strong transition-colors duration-(--duration-state-change)"
      }
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <span
          className={`font-label text-label-md ${isPending ? "text-on-amber-bg" : "text-muted-text"}`}
        >
          {card.label}
        </span>
        <span
          className={`w-8 h-8 rounded-sm flex items-center justify-center text-primary ${isPending ? "bg-amber-bg text-amber-accent" : "bg-surface-subtle"}`}
        >
          <Icon className="w-4 h-4" aria-hidden />
        </span>
      </div>
      <div className="flex items-end justify-between gap-gutter-md">
        <div>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">{card.value}</p>
          <div className="flex flex-wrap items-center gap-gutter-sm mt-gutter-xs">
            <span
              className={`inline-flex items-center font-label text-label-md px-1.5 py-0.5 rounded-xs tabular-nums ${
                isPending
                  ? "text-on-amber-bg bg-amber-bg"
                  : "text-on-success-bg bg-success-bg"
              }`}
            >
              {card.delta}
            </span>
            <span
              className={`font-body text-body-sm ${isPending ? "text-on-amber-bg" : "text-muted-text"}`}
            >
              {isPending ? card.footnote : "Compared to last month."}
            </span>
          </div>
        </div>
        <Sparkline stroke={card.sparklineStroke} path={card.sparklinePath} />
      </div>
    </article>
  );
}