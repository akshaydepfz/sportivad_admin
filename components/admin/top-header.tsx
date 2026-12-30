"use client";

import { Bell, ChevronRight, Menu, Search, Settings } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";

export type AdminHeaderConfig = {
  section?: string;
  title?: string;
  breadcrumb?: { parent: string; current: string };
  searchPlaceholder?: string;
};

export function TopHeader({
  onOpenSidebar,
  header = { section: "Overview", title: "Dashboard" },
}: {
  onOpenSidebar?: () => void;
  header?: AdminHeaderConfig;
}) {
  const searchPlaceholder = header.searchPlaceholder ?? "Search platform...";

  return (
    <header className="sticky top-0 z-20 h-16 bg-surface/95 backdrop-blur-sm border-b border-border px-page-margin flex items-center justify-between gap-gutter-lg">
      <div className="flex items-center gap-gutter-md min-w-0">
        {onOpenSidebar && (
          <button
            type="button"
            aria-label="Open navigation"
            onClick={onOpenSidebar}
            className="lg:hidden p-gutter-xs rounded-sm text-muted-text hover:text-on-surface hover:bg-surface-subtle"
          >
            <Menu className="w-5 h-5" aria-hidden />
          </button>
        )}
        <div className="min-w-0">
          {header.breadcrumb ? (
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-gutter-sm whitespace-nowrap"
            >
              <span className="font-label text-label-lg text-muted-text">
                {header.breadcrumb.parent}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-muted-text shrink-0" aria-hidden />
              <span className="font-label text-label-lg text-on-surface">
                {header.breadcrumb.current}
              </span>
            </nav>
          ) : (
            <>
              <p className="font-label text-label-sm text-muted-text uppercase tracking-wide">
                {header.section}
              </p>
              <h1 className="font-title text-title-sm text-on-surface truncate">
                {header.title}
              </h1>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-gutter-sm shrink-0">
        <div className="hidden md:flex relative">
          <Search
            className="w-3.5 h-3.5 text-muted-text absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden
          />
          <input
            type="search"
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="pl-8 pr-12 py-1.5 rounded-sm bg-background border border-border text-body-sm text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-48 lg:w-64"
          />
          <kbd className="hidden lg:inline absolute right-2 top-1/2 -translate-y-1/2 font-label text-label-sm text-muted-text border border-border rounded-xs px-1">
            ⌘K
          </kbd>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative p-2 rounded-sm text-muted-text hover:text-on-surface hover:bg-surface-subtle"
        >
          <Bell className="w-4 h-4" aria-hidden />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-accent" />
        </button>

        <button
          type="button"
          aria-label="Admin preferences"
          className="hidden sm:inline-flex p-2 rounded-sm text-muted-text hover:text-on-surface hover:bg-surface-subtle"
        >
          <Settings className="w-4 h-4" aria-hidden />
        </button>

        <SignOutButton />
      </div>
    </header>
  );
}