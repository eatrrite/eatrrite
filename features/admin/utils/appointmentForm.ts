import type { BookingConfig } from "@/features/admin/types/appointments";
import { adminSlotSource } from "@/features/admin/utils/appointmentSlots";
import { openTimes } from "@/features/appointment/utils/slots";
import type { Appointment, AppointmentInput, PaymentStatus } from "@/types/appointment";
import type { Lead } from "@/types/lead";

// The appointment form: its starting values, the times it offers and what is still missing.

/** The appointment being edited, or an empty form with the first lead and `defaults`. */
export function startValues(appointment: Appointment | null, leads: Lead[], defaults: Partial<AppointmentInput> = {}): AppointmentInput {
  if (appointment) {
    const { leadId, date, time, service, status, notes, paymentStatus } = appointment;
    return { leadId, date, time, service, status, notes, paymentStatus };
  }
  // An appointment added here usually holds a slot before the lead pays.
  return { leadId: leads[0]?.id ?? "", date: "", time: "", service: "", status: "upcoming", paymentStatus: "due", ...defaults };
}

/** Start times to pick on a date. An edit keeps its saved time even if the hours changed since. */
export function timeChoices(date: string, config: BookingConfig, appointments: Appointment[], editing: Appointment | null): string[] {
  const open = openTimes(date, adminSlotSource(config, appointments, editing?.id), { isAdmin: true });
  if (editing?.date !== date || open.includes(editing.time)) return open;
  return [...open, editing.time].sort();
}

/** Names of the fields still empty, for the "Still needed" line. */
export function missingBasics(input: AppointmentInput): string[] {
  const fields = [
    { name: "lead", value: input.leadId },
    { name: "date", value: input.date },
    { name: "time", value: input.time },
    { name: "service", value: input.service },
  ];
  return fields.filter((field) => !field.value).map((field) => field.name);
}

/** The line under the payment choice. */
export function paymentHint(status: PaymentStatus, feeRupees: number): string {
  if (status === "paid") return `The ₹${feeRupees} fee is received.`;
  if (status === "refunded") return "The fee was given back (usually after a cancellation).";
  return "The slot is held; mark it paid once the fee is received.";
}
