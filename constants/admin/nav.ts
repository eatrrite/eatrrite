import { Calendar, CalendarDays, Clock3, LayoutDashboard, UserRound, Users, type LucideIcon } from "lucide-react";
import { ADMIN_ROUTES } from "@/constants/routes";

export type AdminNavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

// The admin sidebar, in order. `exact`: active only on that address, not on pages below it.
export const ADMIN_NAV: AdminNavItem[] = [
  { href: ADMIN_ROUTES.dashboard, label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: ADMIN_ROUTES.schedule, label: "Schedule", icon: Clock3 },
  { href: ADMIN_ROUTES.leads, label: "Leads", icon: Users },
  { href: ADMIN_ROUTES.appointments, label: "Appointments", icon: CalendarDays },
  { href: ADMIN_ROUTES.calendar, label: "Calendar", icon: Calendar },
  { href: ADMIN_ROUTES.account, label: "Account", icon: UserRound },
];

/** Whether this menu link is the page being shown. */
export function isCurrentNavItem(item: AdminNavItem, pathname: string): boolean {
  return item.exact ? pathname === item.href : pathname.startsWith(item.href);
}
