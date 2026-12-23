import Link from "next/link";
import { ChevronDown, X } from "lucide-react";
import { adminNavigation } from "@/lib/navigation";
import { SportivadLogoMark } from "@/components/admin/sportivad-logo";

export function Sidebar({
  activeId = "dashboard",
  mobileOpen,
  onClose,
}: {
  activeId?: string;
  mobileOpen?: boolean;
  onClose?: () => void;
}) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-64 h-screen bg-surface border-r border-border flex flex-col shrink-0 transform transition-transform duration-(--duration-surface-enter) ease-(--ease-surface-enter) ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      } lg:translate-x-0`}
    >
      <div className="h-16 px-gutter-xl flex items-center justify-between border-b border-border shrink-0">
        <Link
          href="/"
          className="flex items-center gap-gutter-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          <span className="w-8 h-8 rounded-sm bg-primary flex items-center justify-center shrink-0">
            <SportivadLogoMark />
          </span>
          <span className="flex items-center gap-gutter-xs">
            <span className="font-title text-title-sm text-primary tracking-tight font-semibold">
              SPORTIVAD
            </span>
            <span className="font-label text-label-sm px-gutter-xs py-0.5 rounded-xs bg-primary-tint text-on-primary-tint">
              ADMIN
            </span>
          </span>
        </Link>
        {onClose && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            className="lg:hidden p-gutter-xs rounded-sm text-muted-text hover:text-on-surface hover:bg-surface-subtle"
          >
            <X className="w-4 h-4" aria-hidden />
          </button>
        )}
      </div>

      <nav
        aria-label="Main navigation"
        className="flex-1 min-h-0 px-gutter-md py-gutter-lg space-y-gutter-lg overflow-y-auto"
      >
        {adminNavigation.map((section) => (
          <div key={section.title}>
            <p className="px-gutter-sm mb-gutter-xs font-label text-label-sm text-muted-text uppercase">
              {section.title}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = item.id === activeId;
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between gap-gutter-md px-gutter-sm py-gutter-sm rounded-sm font-label text-label-lg transition-colors duration-(--duration-state-change) ${
                        active
                          ? "bg-primary-tint text-on-primary-tint"
                          : "text-muted-text hover:text-on-surface hover:bg-surface-subtle"
                      }`}
                    >
                      <span className="flex items-center gap-gutter-md min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${active ? "text-primary" : ""}`}
                          aria-hidden
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge && (
                        <span
                          className={`font-label text-label-sm px-gutter-xs py-0.5 rounded-xs tabular-nums shrink-0 ${
                            item.badgeVariant === "amber"
                              ? "bg-amber-bg text-on-amber-bg"
                              : "bg-surface-subtle text-muted-text"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-gutter-md shrink-0">
        <button
          type="button"
          className="w-full flex items-center gap-gutter-md px-gutter-sm py-gutter-sm rounded-sm hover:bg-surface-subtle transition-colors text-left"
        >
          <span className="w-9 h-9 rounded-full bg-primary-tint text-primary flex items-center justify-center font-label text-label-lg shrink-0">
            VN
          </span>
          <span className="flex-1 min-w-0">
            <p className="font-label text-label-lg text-on-surface truncate">Vikram Nair</p>
            <p className="font-body text-body-sm text-muted-text truncate">Super Admin</p>
          </span>
          <ChevronDown className="w-4 h-4 text-muted-text shrink-0" aria-hidden />
        </button>
      </div>
    </aside>
  );
}