import type { Period } from "@/features/admin/types/dashboard";
import { isInPeriod } from "@/features/admin/utils/dashboardPeriods";
import type { Appointment } from "@/types/appointment";

// The four numbers on the dashboard, one function each. The first three count appointments by the
// day they were booked.

export function countUpcoming(appointments: Appointment[], period: Period): number {
  return appointments.filter((item) => item.status === "upcoming" && isInPeriod(item.createdAt, period)).length;
}

export function countCompleted(appointments: Appointment[], period: Period): number {
  return appointments.filter((item) => item.status === "completed" && isInPeriod(item.createdAt, period)).length;
}

/** Fee still due. A cancelled one is not owed. */
export function countDue(appointments: Appointment[], period: Period): number {
  const due = appointments.filter((item) => item.paymentStatus === "due" && item.status !== "cancelled");
  return due.filter((item) => isInPeriod(item.createdAt, period)).length;
}

/**
 * Rupees received and kept, by the day they were paid. A refunded fee is not revenue. A cancelled
 * booking still counts until it is marked refunded, since the money is still held.
 */
export function sumRevenue(appointments: Appointment[], period: Period, feeRupees: number): number {
  const paid = appointments.filter((item) => item.paymentStatus === "paid" && isInPeriod(item.paidAt ?? item.createdAt, period));
  return paid.length * feeRupees;
}

/** The change in percent. Null when there was nothing before to compare with. */
export function percentChange(current: number, previous: number): number | null {
  if (previous !== 0) return Math.round(((current - previous) / previous) * 100);
  return current === 0 ? 0 : null;
}
