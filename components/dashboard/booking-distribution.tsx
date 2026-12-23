import { distributionLegend } from "@/lib/dashboard-data";

export function BookingDistribution() {
  return (
    <article className="bg-surface border border-border rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-lg">
      <header>
        <h2 className="font-headline text-headline-md text-on-surface">Booking Distribution</h2>
        <p className="font-body text-body-sm text-muted-text mt-0.5">
          Share across platform categories.
        </p>
      </header>

      <div className="flex items-center justify-center py-gutter-sm">
        <div className="relative w-44 h-44 flex items-center justify-center">
          <svg
            viewBox="0 0 160 160"
            className="w-44 h-44 -rotate-90"
            role="img"
            aria-label="Booking distribution: Sports Venues 52%, Events 28%, Adventures 20%"
          >
            <circle cx="80" cy="80" r="60" fill="none" stroke="#F2F5F2" strokeWidth="18" />
            <circle
              cx="80"
              cy="80"
              r="60"
              fill="none"
              stroke="#153D2E"
              strokeWidth="18"
              strokeDasharray="196.03 376.99"
              strokeDashoffset="0"
            />
            <circle
              cx="80"
              cy="80"
              r="60"
              fill="none"
              stroke="#245B43"
              strokeWidth="18"
              strokeDasharray="105.56 376.99"
              strokeDashoffset="-196.03"
            />
            <circle
              cx="80"
              cy="80"
              r="60"
              fill="none"
              stroke="#B8F36B"
              strokeWidth="18"
              strokeDasharray="75.40 376.99"
              strokeDashoffset="-301.59"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              12,840
            </span>
            <span className="font-label text-label-md text-muted-text">Total Bookings</span>
          </div>
        </div>
      </div>

      <ul className="space-y-gutter-sm pt-gutter-sm border-t border-border">
        {distributionLegend.map((item) => (
          <li key={item.label} className="flex items-center justify-between">
            <span className="flex items-center gap-gutter-sm">
              <span
                className={`w-2.5 h-2.5 rounded-xs shrink-0 ${item.color}`}
                aria-hidden
              />
              <span className="font-body text-body-sm text-on-surface">{item.label}</span>
            </span>
            <span className="font-label text-label-lg text-on-surface tabular-nums">
              {item.value}
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}