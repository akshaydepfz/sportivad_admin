"use client";

import { ChevronRight, Menu } from "lucide-react";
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
        <SignOutButton />
      </div>
    </header>
  );
}