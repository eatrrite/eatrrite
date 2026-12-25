import { parseISO } from "date-fns";
import { PAYMENT_TONES } from "@/constants/admin/appointments";
import { adminNow, isInDateRange, matchesDatePreset } from "@/utils/admin/dates";

// The Appointments list: what bulk actions may change, payment state, filtering and order.

/** Bulk "mark as completed" changes only these. Cancelled stays cancelled: its slot may be rebooked. */
export function canBulkComplete(status) {
  return status === "upcoming" || status === "not-attended";
}

/** The payment as the admin sees it; null when there is nothing to show (due but cancelled). */
export function paymentState(item) {
  if (item.paymentStatus === "refunded") return "refunded";
  if (item.paymentStatus === "paid") return "done";
  if (item.status === "cancelled") return null;
  return "due";
}

/** The initials circle colour, from the payment. */
export function paymentAvatarTone(item) {
  return PAYMENT_TONES[paymentState(item) ?? "none"].avatar;
}

function slotOf(item) {
  return `${item.date} ${item.time}`;
}

// Last added or changed first by default; ties (and date sorts) fall back to the slot.
function sortAppointments(items, sort) {
  return [...items].sort((a, b) => {
    if (sort === "date-asc") return slotOf(a).localeCompare(slotOf(b));
    if (sort === "date-desc") return slotOf(b).localeCompare(slotOf(a));
    return b.updatedAt.localeCompare(a.updatedAt) || slotOf(b).localeCompare(slotOf(a));
  });
}

// True when the search text is in the lead's name, the service or the date.
function matchesQuery(item, query) {
  if (!query) return true;
  return item.leadName.toLowerCase().includes(query) || item.service.toLowerCase().includes(query) || item.date.includes(query);
}

export function filterAppointments(appointments, filters) {
  const query = filters.query.trim().toLowerCase();
  const reference = parseISO(adminNow());

  const shown = appointments.filter((item) => {
    if (filters.status !== "all" && item.status !== filters.status) return false;
    if (!matchesDatePreset(item.date, filters.date, reference)) return false;
    if (!isInDateRange(item.date, filters.dateRange)) return false;
    if (filters.payment !== "all" && item.paymentStatus !== filters.payment) return false;
    return matchesQuery(item, query);
  });
  return sortAppointments(shown, filters.sort);
}
