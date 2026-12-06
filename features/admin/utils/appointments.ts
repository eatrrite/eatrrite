import { parseISO } from "date-fns";
import { PAYMENT_TONES } from "@/features/admin/constants/appointments";
import type { AppointmentListFilters, PaymentState } from "@/features/admin/types/appointments";
import { adminNow, isInDateRange, matchesDatePreset } from "@/features/admin/utils/dates";
import type { Appointment, AppointmentStatus } from "@/types/appointment";
import type { Lead } from "@/types/lead";

// The Appointments list: what bulk actions may change, payment state, filtering and order.

type PaymentFields = Pick<Appointment, "status" | "paymentStatus">;

/** Bulk "mark as completed" changes only these. Cancelled stays cancelled: its slot may be rebooked. */
export function canBulkComplete(status: AppointmentStatus): boolean {
  return status === "upcoming" || status === "not-attended";
}

/** The payment as the admin sees it; null when there is nothing to show (due but cancelled). */
export function paymentState(item: PaymentFields): PaymentState | null {
  if (item.paymentStatus === "refunded") return "refunded";
  if (item.paymentStatus === "paid") return "done";
  if (item.status === "cancelled") return null;
  return "due";
}

export function needsPaymentAction(item: PaymentFields): boolean {
  return paymentState(item) === "due";
}

/** The initials circle colour, from the payment. */
export function paymentAvatarTone(item: PaymentFields): string {
  return PAYMENT_TONES[paymentState(item) ?? "none"].avatar;
}

function slotOf(item: Appointment): string {
  return `${item.date} ${item.time}`;
}

// Last added or changed first by default; ties (and date sorts) fall back to the slot.
function sortAppointments(items: Appointment[], sort: AppointmentListFilters["sort"]): Appointment[] {
  return [...items].sort((a, b) => {
    if (sort === "date-asc") return slotOf(a).localeCompare(slotOf(b));
    if (sort === "date-desc") return slotOf(b).localeCompare(slotOf(a));
    return b.updatedAt.localeCompare(a.updatedAt) || slotOf(b).localeCompare(slotOf(a));
  });
}

// True when the search text is in the lead's name, the service or the date.
function matchesQuery(item: Appointment, leadName: string, query: string): boolean {
  if (!query) return true;
  return leadName.includes(query) || item.service.toLowerCase().includes(query) || item.date.includes(query);
}

export function filterAppointments(appointments: Appointment[], leads: Lead[], filters: AppointmentListFilters): Appointment[] {
  const query = filters.query.trim().toLowerCase();
  const reference = parseISO(adminNow());
  const names = new Map(leads.map((lead) => [lead.id, lead.name.toLowerCase()]));

  const shown = appointments.filter((item) => {
    if (filters.status !== "all" && item.status !== filters.status) return false;
    if (!matchesDatePreset(item.date, filters.date, reference)) return false;
    if (!isInDateRange(item.date, filters.dateRange)) return false;
    if (filters.payment !== "all" && item.paymentStatus !== filters.payment) return false;
    return matchesQuery(item, names.get(item.leadId) ?? "", query);
  });
  return sortAppointments(shown, filters.sort);
}
