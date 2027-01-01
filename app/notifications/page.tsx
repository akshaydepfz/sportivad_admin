import { AdminShell } from "@/components/admin/admin-shell";
import { NotificationsManagement } from "@/components/notifications/notifications-management";

export default function NotificationsPage() {
  return (
    <AdminShell
      activeNavId="notifications"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "Platform", current: "Notifications" },
        searchPlaceholder: "Search campaign ID, title, audience or creator...",
      }}
    >
      <NotificationsManagement />
    </AdminShell>
  );
}