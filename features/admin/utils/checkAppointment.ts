import { APPOINTMENT_STATUSES, PAYMENT_STATUSES } from "@/features/admin/constants/appointments";
import { isValidDate } from "@/utils/dateTime";
import type { AppointmentInput } from "@/types/appointment";
import { isUuid } from "@/utils/validate";

const MAX_NOTES = 5000;

// What is wrong with an appointment form, or null. Whether the time is free is checked separately
// (appointmentTimeError).
export function appointmentMistake(input: AppointmentInput, services: string[]): string | null {
  if (!isUuid(input.leadId)) return "Choose a lead.";
  if (!isValidDate(input.date) || !/^\d{2}:\d{2}$/.test(input.time)) return "Choose a date and time.";
  if (!services.includes(input.service)) return "Choose a service.";
  if (!APPOINTMENT_STATUSES.includes(input.status)) return "Choose a status.";
  if (!PAYMENT_STATUSES.includes(input.paymentStatus)) return "Choose a payment status.";
  if ((input.notes ?? "").length > MAX_NOTES) return `Keep the notes under ${MAX_NOTES} characters.`;
  return null;
}
