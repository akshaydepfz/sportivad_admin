"use client";

export type DetailTabItem<T extends string> = {
  id: T;
  label: string;
  badge?: string;
};

type DetailTabBarProps<T extends string> = {
  tabs: DetailTabItem<T>[];
  activeTab: T;
  onChange: (tab: T) => void;
  ariaLabel: string;
  /** Use chip tabs from tablet up when horizontal space is tight (e.g. listing detail + sidebar). */
  layout?: "full" | "narrow";
};

const underlineTabClass =
  "shrink-0 snap-start min-h-11 px-gutter-md xl:px-gutter-lg py-gutter-md border-b-2 font-label text-label-md xl:text-label-lg whitespace-nowrap inline-flex items-center gap-1.5 transition-colors duration-(--duration-state-change) focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

function TabBadge({ badge, active }: { badge: string; active: boolean }) {
  return (
    <span
      className={`px-1.5 py-0.5 rounded-xs font-label text-label-sm tabular-nums ${
        active ? "bg-primary-tint text-on-primary-tint" : "bg-surface-subtle text-muted-text"
      }`}
    >
      {badge}
    </span>
  );
}

function ChipTabs<T extends string>({
  tabs,
  activeTab,
  onChange,
  ariaLabel,
  className,
}: DetailTabBarProps<T> & { className?: string }) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex flex-wrap gap-gutter-xs px-gutter-lg sm:px-gutter-xl py-gutter-md ${className ?? ""}`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`min-h-10 px-gutter-md py-2 rounded-md font-label text-label-md inline-flex items-center gap-1.5 transition-colors ${
              isActive
                ? "bg-primary text-on-primary shadow-sm"
                : "bg-surface-subtle text-muted-text hover:text-on-surface border border-border"
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge ? (
              <span
                className={`px-1.5 py-0.5 rounded-xs text-label-sm tabular-nums ${
                  isActive ? "bg-secondary/40 text-on-primary" : "bg-surface text-muted-text"
                }`}
              >
                {tab.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function DetailTabBar<T extends string>({
  tabs,
  activeTab,
  onChange,
  ariaLabel,
  layout = "full",
}: DetailTabBarProps<T>) {
  if (layout === "narrow") {
    return (
      <div className="border-b border-border bg-surface">
        <label className="sm:hidden flex flex-col gap-gutter-xs px-gutter-lg py-gutter-md">
          <span className="font-label text-label-sm text-muted-text">Section</span>
          <select
            value={activeTab}
            onChange={(e) => onChange(e.target.value as T)}
            aria-label={ariaLabel}
            className="w-full py-2.5 pl-3 pr-8 rounded-sm bg-background border border-border font-label text-label-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          >
            {tabs.map((tab) => (
              <option key={tab.id} value={tab.id}>
                {tab.label}
                {tab.badge ? ` (${tab.badge})` : ""}
              </option>
            ))}
          </select>
        </label>
        <ChipTabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={onChange}
          ariaLabel={ariaLabel}
          className="hidden sm:flex"
        />
      </div>
    );
  }

  return (
    <div className="border-b border-border bg-surface">
      <label className="md:hidden flex flex-col gap-gutter-xs px-gutter-lg py-gutter-md">
        <span className="font-label text-label-sm text-muted-text">Section</span>
        <select
          value={activeTab}
          onChange={(e) => onChange(e.target.value as T)}
          aria-label={ariaLabel}
          className="w-full py-2.5 pl-3 pr-8 rounded-sm bg-background border border-border font-label text-label-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        >
          {tabs.map((tab) => (
            <option key={tab.id} value={tab.id}>
              {tab.label}
              {tab.badge ? ` (${tab.badge})` : ""}
            </option>
          ))}
        </select>
      </label>

      <ChipTabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={onChange}
        ariaLabel={ariaLabel}
        className="hidden md:flex lg:hidden"
      />

      <div className="hidden lg:block relative">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-surface to-transparent"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-surface to-transparent"
          aria-hidden
        />
        <div
          role="tablist"
          aria-label={ariaLabel}
          className="flex gap-0 overflow-x-auto px-gutter-xl scroll-smooth snap-x snap-mandatory [scrollbar-width:thin]"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChange(tab.id)}
                className={`${underlineTabClass} ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-text hover:text-on-surface hover:border-border-strong"
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge ? <TabBadge badge={tab.badge} active={isActive} /> : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}