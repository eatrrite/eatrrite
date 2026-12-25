// One consultation as the admin lists it (er_appointments with the lead's name). The questionnaire
// answers are not here: they are health details, loaded only when one appointment is opened.

export type AppointmentStatus = "upcoming" | "completed" | "not-attended" | "cancelled";

/** payment_status in the database. */
export type PaymentStatus = "paid" | "due" | "refunded";

export type Appointment = {
  id: string;
  leadId: string;
  leadName: string;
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
  /** The questionnaire is filled in. */
  answered: boolean;
  createdAt: string;
  updatedAt: string;
};

/** What the admin's appointment form saves. */
export type AppointmentInput = Pick<Appointment, "leadId" | "date" | "time" | "service" | "status" | "notes" | "paymentStatus">;
