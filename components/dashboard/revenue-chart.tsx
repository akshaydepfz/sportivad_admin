import { SegmentedTabs } from "@/components/ui/segmented-tabs";

export function RevenueChart() {
  return (
    <article className="lg:col-span-2 bg-surface border border-border rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-on-surface">Revenue Overview</h2>
          <p className="font-body text-body-sm text-muted-text mt-0.5">
            Track platform revenue over time.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface">
              <span className="w-2.5 h-2.5 rounded-full bg-primary" aria-hidden />
              Revenue (₹)
            </span>
            <span className="inline-flex items-center gap-1.5 font-label text-label-md text-muted-text">
              <span
                className="w-2.5 h-2.5 rounded-full bg-accent-lime border border-primary"
                aria-hidden
              />
              Bookings
            </span>
          </div>
          <SegmentedTabs
            ariaLabel="Revenue timeframe"
            options={["Daily", "Weekly", "Monthly"]}
            defaultValue="Monthly"
          />
        </div>
      </header>

      <svg
        viewBox="0 0 720 250"
        className="w-full h-60 overflow-visible"
        role="img"
        aria-label="Revenue and booking trend chart"
      >
        <g className="text-muted-text" fontFamily="Inter, sans-serif" fontSize="11" fill="#57615A">
          <line x1="56" y1="20" x2="700" y2="20" stroke="#E8ECE8" strokeDasharray="3 3" />
          <text x="48" y="24" textAnchor="end">
            ₹25L
          </text>
          <line x1="56" y1="65" x2="700" y2="65" stroke="#E8ECE8" strokeDasharray="3 3" />
          <text x="48" y="69" textAnchor="end">
            ₹20L
          </text>
          <line x1="56" y1="110" x2="700" y2="110" stroke="#E8ECE8" strokeDasharray="3 3" />
          <text x="48" y="114" textAnchor="end">
            ₹15L
          </text>
          <line x1="56" y1="155" x2="700" y2="155" stroke="#E8ECE8" strokeDasharray="3 3" />
          <text x="48" y="159" textAnchor="end">
            ₹10L
          </text>
          <line x1="56" y1="200" x2="700" y2="200" stroke="#E8ECE8" />
          <text x="48" y="204" textAnchor="end">
            ₹5L
          </text>
        </g>
        <path
          d="M80 164 L168 148 L256 154 L344 120 L432 108 L520 76 L608 58 L684 36 L684 200 L80 200 Z"
          fill="#EBF3EC"
          opacity="0.65"
        />
        <path
          d="M80 176 L168 166 L256 160 L344 142 L432 132 L520 106 L608 92 L684 74"
          fill="none"
          stroke="#84BB3A"
          strokeWidth="2"
          strokeDasharray="5 4"
          strokeLinecap="round"
        />
        <path
          d="M80 164 L168 148 L256 154 L344 120 L432 108 L520 76 L608 58 L684 36"
          fill="none"
          stroke="#153D2E"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g fontFamily="Inter, sans-serif" fontSize="11" fill="#57615A" textAnchor="middle">
          {["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => (
            <text key={m} x={80 + i * 88} y="224">
              {m}
            </text>
          ))}
        </g>
        {[
          [80, 164],
          [168, 148],
          [256, 154],
          [344, 120],
          [432, 108],
          [520, 76],
          [608, 58],
          [684, 36],
        ].map(([cx, cy], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={i === 7 ? 5 : 4}
            fill={i === 7 ? "#B8F36B" : "#FFFFFF"}
            stroke="#153D2E"
            strokeWidth={i === 7 ? 2.5 : 2}
          />
        ))}
      </svg>
    </article>
  );
}