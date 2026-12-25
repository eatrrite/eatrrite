import type { AppointmentListFilters, AppointmentDateFilter, PaymentState } from "@/features/admin/types/appointments";
import type { AppointmentStatus, PaymentStatus } from "@/types/appointment";

// Names and choices on the Appointments screens.

export const APPOINTMENT_STATUSES = ["upcoming", "completed", "not-attended", "cancelled"] as const satisfies readonly AppointmentStatus[];

export const PAYMENT_STATUSES = ["paid", "due", "refunded"] as const satisfies readonly PaymentStatus[];

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  upcoming: "Upcoming",
  completed: "Completed",
  "not-attended": "Not attended",
  cancelled: "Cancelled",
};

export const APPOINTMENT_STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...APPOINTMENT_STATUSES.map((status) => ({ value: status, label: APPOINTMENT_STATUS_LABELS[status] })),
] as const;

/** The date presets of the Appointments and Leads lists. */
export const APPOINTMENT_DATE_FILTER_OPTIONS: { value: AppointmentDateFilter; label: string }[] = [
  { value: "all", label: "All dates" },
  { value: "today", label: "Today" },
  { value: "this-week", label: "This week" },
  { value: "this-month", label: "This month" },
];

/** Order of the Appointments list. */
export const APPOINTMENT_SORT_OPTIONS = [
  { value: "updated", label: "Recently added or edited first", short: "Sort: Recently edited" },
  { value: "date-asc", label: "Appointment date, oldest first", short: "Sort: Oldest date" },
  { value: "date-desc", label: "Appointment date, newest first", short: "Sort: Newest date" },
] as const;

/** Payment filter on the Appointments list, from payment_status. */
export const APPOINTMENT_PAYMENT_FILTER_OPTIONS = [
  { value: "all", label: "All payments" },
  { value: "paid", label: "Paid" },
  { value: "due", label: "Payment due" },
  { value: "refunded", label: "Refunded" },
] as const;

export const PAYMENT_STATE_LABELS: Record<PaymentState, string> = {
  due: "Payment due",
  done: "Payment done",
  refunded: "Refunded",
};

/** Names for payment_status in the form and the filter. */
export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: "Paid",
  due: "Due",
  refunded: "Refunded",
};

/**
 * The only colours in the appointment lists come from the payment: green done, red on pink due,
 * blue refunded; grey when there is nothing to show. `text` is the line under the name, `avatar`
 * the initials circle.
 */
export const PAYMENT_TONES: Record<PaymentState | "none", { text: string; avatar: string }> = {
  done: { text: "text-green-700", avatar: "bg-green-100 text-green-800" },
  due: { text: "text-alert-text", avatar: "bg-alert-bg text-alert-text" },
  refunded: { text: "text-sky-700", avatar: "bg-sky-100 text-sky-800" },
  none: { text: "text-muted-foreground", avatar: "bg-pill text-muted-foreground" },
};

// The list as it opens: everything, last changed first.
export const APPOINTMENT_LIST_DEFAULT_FILTERS: AppointmentListFilters = {
  query: "",
  status: "all",
  date: "all",
  payment: "all",
  sort: "updated",
};
