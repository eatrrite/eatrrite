import { CalendarCheck2, CalendarClock, IndianRupee, WalletCards } from "lucide-react";
import type { DashboardFilters, DateWindow, StatsCardModel } from "@/features/admin/types/dashboard";
import {
  getCustomPreviousWindow,
  getCustomWindow,
  getPreviousWindow,
  getRangeWindow,
  isInWindow,
  trendLabelFor,
} from "@/features/admin/utils/dashboardWindows";
import type { Appointment, AppointmentStatus } from "@/types/appointment";

// The four dashboard cards: upcoming, completed, payments due and revenue (fees received × fee).

type Count = (window: DateWindow) => number;

function matchesStatus(appointment: Appointment, filters: DashboardFilters): boolean {
  return filters.status === "all" || appointment.status === filters.status;
}

// Appointments booked in the window (created_at) that pass the status filter.
function bookedIn(appointments: Appointment[], filters: DashboardFilters, window: DateWindow): Appointment[] {
  return appointments.filter((item) => matchesStatus(item, filters) && isInWindow(item.createdAt, window));
}

function countWithStatus(appointments: Appointment[], status: AppointmentStatus, filters: DashboardFilters, window: DateWindow): number {
  return bookedIn(appointments, filters, window).filter((item) => item.status === status).length;
}

/** Fee still due (payment_status 'due'). A cancelled one is not owed. */
function countDue(appointments: Appointment[], filters: DashboardFilters, window: DateWindow): number {
  return bookedIn(appointments, filters, window).filter((item) => item.paymentStatus === "due" && item.status !== "cancelled").length;
}

/**
 * Fees received and kept in the window (payment_status 'paid'), by when they were paid (paid_at,
 * else the booking time). A refunded fee is not revenue. A cancelled booking still counts until it
 * is marked refunded, since the money is still held.
 */
function countPaid(appointments: Appointment[], filters: DashboardFilters, window: DateWindow): number {
  const paid = appointments.filter((item) => item.paymentStatus === "paid" && matchesStatus(item, filters));
  return paid.filter((item) => isInWindow(item.paidAt ?? item.createdAt, window)).length;
}

export function percentChange(current: number, previous: number): number | null {
  if (previous !== 0) return Math.round(((current - previous) / previous) * 100);
  if (current === 0) return 0;
  return null;
}

export function buildDashboardStats(
  appointments: Appointment[],
  filters: DashboardFilters,
  reference: Date,
  feeRupees: number,
): StatsCardModel[] {
  const custom = filters.dateRange?.from ? filters.dateRange : null;
  const current = custom ? getCustomWindow(custom) : getRangeWindow(filters.range, reference);
  const previous = custom ? getCustomPreviousWindow(custom) : getPreviousWindow(filters.range, reference);
  const trendLabel = trendLabelFor(filters.range, custom !== null);
  if (!current) return [];

  // The value now, and its change against the window before (none for "all time").
  const measure = (count: Count) => {
    const now = count(current);
    const trendPercent = previous ? percentChange(now, count(previous)) : null;
    return { now, trendPercent };
  };
  const upcoming = measure((w) => countWithStatus(appointments, "upcoming", filters, w));
  const completed = measure((w) => countWithStatus(appointments, "completed", filters, w));
  const due = measure((w) => countDue(appointments, filters, w));
  const revenue = measure((w) => countPaid(appointments, filters, w) * feeRupees);

  return [
    { id: "upcoming", label: "Appointments Upcoming", value: String(upcoming.now), icon: CalendarClock, tone: "teal", trendPercent: upcoming.trendPercent, trendLabel },
    { id: "completed", label: "Appointments Completed", value: String(completed.now), icon: CalendarCheck2, tone: "leaf", trendPercent: completed.trendPercent, trendLabel },
    { id: "due", label: "Due Payments", value: String(due.now), icon: WalletCards, tone: "gold", trendPercent: due.trendPercent, trendLabel },
    { id: "revenue", label: "Revenue", value: `₹${revenue.now.toLocaleString("en-IN")}`, icon: IndianRupee, tone: "coral", trendPercent: revenue.trendPercent, trendLabel },
  ];
}
