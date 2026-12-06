import type { QuestionnaireAnswers } from "@/features/appointment/types/questionnaire";

// One consultation, as the booking flow saves it and the admin shows and edits it (er_appointments).

export type AppointmentStatus = "upcoming" | "completed" | "not-attended" | "cancelled";

/** payment_status in the database. */
export type PaymentStatus = "paid" | "due" | "refunded";

export type Appointment = {
  id: string;
  leadId: string;
  date: string;
  time: string;
  service: string;
  status: AppointmentStatus;
  notes?: string;
  meetLink?: string;
  /** Razorpay payment id of a website booking. Stops one payment creating two appointments. */
  paymentId?: string;
  /** The ₹800 fee: paid, still due, or refunded (paid then given back, usually after a cancel). */
  paymentStatus: PaymentStatus;
  /** When the fee was received (paid_at). Places revenue in the dashboard's date range. */
  paidAt?: string;
  questionnaire: QuestionnaireAnswers;
  createdAt: string;
  updatedAt: string;
};

export type AppointmentInput = Omit<Appointment, "id" | "createdAt" | "updatedAt">;
