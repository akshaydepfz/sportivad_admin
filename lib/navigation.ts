import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CalendarCheck,
  ClipboardList,
  Compass,
  Gift,
  IndianRupee,
  LayoutDashboard,
  LifeBuoy,
  MapPin,
  Megaphone,
  Settings,
  Shield,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";

export type NavItem = {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  badgeVariant?: "amber" | "neutral";
};

export type NavSection = {
  title: string;
  items: NavItem[];
};

export const adminNavigation: NavSection[] = [
  {
    title: "OVERVIEW",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      {
        id: "partners",
        label: "Partners",
        href: "/partners",
        icon: Building2,
        badge: "4",
        badgeVariant: "amber",
      },
      {
        id: "listings",
        label: "Listings",
        href: "/listings",
        icon: MapPin,
        badge: "42",
        badgeVariant: "amber",
      },
      {
        id: "bookings",
        label: "Bookings",
        href: "/bookings",
        icon: CalendarCheck,
      },
      {
        id: "payments",
        label: "Payments & Refunds",
        href: "/payments",
        icon: IndianRupee,
      },
      {
        id: "settlements",
        label: "Settlements",
        href: "#settlements",
        icon: Wallet,
      },
      {
        id: "customers",
        label: "Customers",
        href: "/customers",
        icon: Users,
      },
      {
        id: "co-players",
        label: "Co-Players",
        href: "/co-players",
        icon: UserRound,
      },
    ],
  },
  {
    title: "PLATFORM",
    items: [
      {
        id: "discovery",
        label: "Discovery & Content",
        href: "#discovery",
        icon: Compass,
      },
      {
        id: "promotions",
        label: "Promotions",
        href: "/promotions",
        icon: Gift,
      },
      {
        id: "notifications",
        label: "Notifications",
        href: "#notifications",
        icon: Megaphone,
      },
      {
        id: "support",
        label: "Support",
        href: "/support",
        icon: LifeBuoy,
      },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      {
        id: "reports",
        label: "Reports & Analytics",
        href: "#reports",
        icon: ClipboardList,
      },
      {
        id: "settings",
        label: "Settings & Team",
        href: "/settings",
        icon: Settings,
      },
      {
        id: "audit",
        label: "Audit Logs",
        href: "#audit",
        icon: Shield,
      },
    ],
  },
];