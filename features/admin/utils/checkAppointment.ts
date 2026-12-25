import { APPOINTMENT_STATUSES, PAYMENT_STATUSES } from "@/features/admin/constants/appointments";
import { isAnswerList } from "@/features/appointment/utils/questionnaire";
import { isValidDate } from "@/features/appointment/utils/time";
import type { AppointmentInput } from "@/types/appointment";
import { isUuid } from "@/utils/validate";

const MAX_NOTES = 5000;

// What is wrong with an appointment form, or null. Whether the time is free is checked separately
// (adminSlotError).
export function appointmentMistake(input: AppointmentInput, services: string[]): string | null {
  if (!isUuid(input.leadId)) return "Choose a lead.";
  if (!isValidDate(input.date) || !/^\d{2}:\d{2}$/.test(input.time)) return "Choose a date and time.";
  if (!services.includes(input.service)) return "Choose a service.";
  if (!APPOINTMENT_STATUSES.includes(input.status)) return "Choose a status.";
  if (!PAYMENT_STATUSES.includes(input.paymentStatus)) return "Choose a payment status.";
  if ((input.notes ?? "").length > MAX_NOTES) return `Keep the notes under ${MAX_NOTES} characters.`;
  if (input.meetLink && !input.meetLink.startsWith("https://")) return "The Meet link must start with https://.";
  if (!isAnswerList(input.questionnaire)) return "The questionnaire answers could not be read.";
  return null;
}
