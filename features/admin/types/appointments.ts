import type { DateRange } from "react-day-picker";
import type { BookingSettings } from "@/features/appointment/types/slots";
import type { AppointmentStatus, PaymentStatus } from "@/types/appointment";
import type { Lead } from "@/types/lead";
import type { QuestionnaireAnswers, QuestionnaireQuestion } from "@/types/questionnaire";
import type { DaySchedule } from "@/types/schedule";

// The Appointments list: its filters and order, and what a payment means on screen.

export type AppointmentDateFilter = "all" | "today" | "this-week" | "this-month";

type AppointmentPaymentFilter = "all" | PaymentStatus;

/** List order: last added or changed first (updated_at), or by appointment date and time. */
type AppointmentSort = "updated" | "date-asc" | "date-desc";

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

/** What the appointment form follows: working hours, booking rules and the services to choose from. */
export type BookingConfig = { days: DaySchedule[]; settings: BookingSettings; services: string[] };

/** One appointment's questionnaire, loaded when the appointment is opened. */
export type AppointmentQuestionnaire = {
  person: Pick<Lead, "name" | "phone" | "age" | "gender">;
  questions: QuestionnaireQuestion[];
  answers: QuestionnaireAnswers;
};
