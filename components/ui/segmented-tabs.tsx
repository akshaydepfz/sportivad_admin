"use client";

import { useState } from "react";

export function SegmentedTabs({
  options,
  defaultValue,
  ariaLabel,
}: {
  options: string[];
  defaultValue: string;
  ariaLabel: string;
}) {
  const [active, setActive] = useState(defaultValue);

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex items-center p-1 rounded-sm bg-surface-subtle border border-border gap-1"
    >
      {options.map((option) => {
        const selected = active === option;
        return (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => setActive(option)}
            className={`px-gutter-md py-1 rounded-xs font-label text-label-md transition-colors duration-(--duration-state-change) ${
              selected
                ? "bg-surface text-primary border border-border"
                : "text-muted-text hover:text-on-surface"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}