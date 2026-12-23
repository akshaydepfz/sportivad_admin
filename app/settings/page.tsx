import { AdminShell } from "@/components/admin/admin-shell";
import { PlatformSettingsView } from "@/components/settings/platform-settings-view";

export default function SettingsPage() {
  return (
    <AdminShell
      activeNavId="settings"
      showNotificationStrip={false}
      header={{
        breadcrumb: { parent: "System", current: "Platform Settings" },
        searchPlaceholder: "Search settings, keys, or configuration...",
      }}
    >
      <PlatformSettingsView />
    </AdminShell>
  );
}