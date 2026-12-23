import type { ReactNode } from "react";

type BadgeVariant = "success" | "warning" | "error" | "neutral" | "primary" | "lime";

const variants: Record<BadgeVariant, string> = {
  success: "bg-success-bg text-on-success-bg",
  warning: "bg-amber-bg text-on-amber-bg",
  error: "bg-danger-bg text-on-danger-bg",
  neutral: "bg-surface-subtle text-on-surface border border-border",
  primary: "bg-primary-tint text-on-primary-tint",
  lime: "bg-accent-lime text-on-accent-lime",
};

const dotColors: Partial<Record<BadgeVariant, string>> = {
  success: "bg-secondary",
  warning: "bg-amber-accent",
  error: "bg-danger-accent",
};

export function Badge({
  children,
  variant = "neutral",
  dot,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
}) {
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 px-gutter-sm py-0.5 rounded-xs font-label text-label-md ${variants[variant]}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColors[variant] ?? "bg-muted-text"}`}
          aria-hidden
        />
      )}
      {children}
    </span>
  );
}