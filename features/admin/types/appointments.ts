import type { DateRange } from "react-day-picker";
import type { AppointmentStatus, PaymentStatus } from "@/types/appointment";

// The Appointments list: its filters and order, and what a payment means on screen.

export type AppointmentDateFilter = "all" | "today" | "this-week" | "this-month";

export type AppointmentPaymentFilter = "all" | PaymentStatus;

/** List order: last added or changed first (updated_at), or by appointment date and time. */
export type AppointmentSort = "updated" | "date-asc" | "date-desc";

export type AppointmentListFilters = {
  query: string;
  status: "all" | AppointmentStatus;
  date: AppointmentDateFilter;
  payment: AppointmentPaymentFilter;
  sort: AppointmentSort;
  /** Appointments on days between these (replaces the date preset while set). */
  dateRange?: DateRange;
};

/**
 * What an appointment's payment means for the admin, from payment_status and the status:
 * - "due": the fee is owed (not for a cancelled one, which owes nothing); needs action, so red
 * - "done": paid (a cancelled one too, until "Mark as refunded" in the details)
 * - "refunded": given back
 */
export type PaymentState = "due" | "done" | "refunded";
