"use client";

import { useState } from "react";
import { NotificationStrip } from "@/components/admin/notification-strip";
import { Sidebar } from "@/components/admin/sidebar";
import { TopHeader, type AdminHeaderConfig } from "@/components/admin/top-header";

export function AdminShell({
  children,
  activeNavId = "dashboard",
  header,
  showNotificationStrip = true,
}: {
  children: React.ReactNode;
  activeNavId?: string;
  header?: AdminHeaderConfig;
  showNotificationStrip?: boolean;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation backdrop"
          className="fixed inset-0 bg-on-background/30 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <Sidebar
        activeId={activeNavId}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="min-h-screen flex flex-col min-w-0 lg:pl-64">
        <TopHeader header={header} onOpenSidebar={() => setMobileOpen(true)} />
        {showNotificationStrip ? <NotificationStrip /> : null}
        <main className="flex-1 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}