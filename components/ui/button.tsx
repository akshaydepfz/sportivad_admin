import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "icon";

const base =
  "inline-flex items-center justify-center gap-gutter-sm font-label transition-colors duration-(--duration-state-change) ease-(--ease-state-change) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40 disabled:cursor-not-allowed";

const variants: Record<ButtonVariant, string> = {
  primary:
    "px-gutter-lg py-gutter-sm rounded-sm bg-primary text-on-primary hover:bg-secondary text-label-lg",
  secondary:
    "px-gutter-md py-1.5 rounded-sm bg-surface text-on-surface border border-border hover:bg-surface-subtle text-label-md",
  icon: "p-gutter-xs rounded-sm text-muted-text hover:text-on-surface hover:bg-surface-subtle",
};

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
}) {
  return (
    <button type="button" className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}