import { isValidDate } from "./dateTime";
import { cleanText, isUuid } from "./validate";

export const PAYMENT_STATUSES = ["paid", "due", "refunded"];

const APPOINTMENT_STATUSES = ["upcoming", "completed", "not-attended", "cancelled"];
const MAX_NOTES = 5000;

// What is wrong with an appointment form, or null. Whether the time is free is checked separately
// (appointmentTimeError)
export function appointmentMistake(input, services) {
  if (!isUuid(input.leadId)) return "Choose a lead.";
  if (!isValidDate(input.date) || !/^\d{2}:\d{2}$/.test(cleanText(input.time))) return "Choose a date and time.";
  if (!services.includes(input.service)) return "Choose a service.";
  if (!APPOINTMENT_STATUSES.includes(input.status)) return "Choose a status.";
  if (!PAYMENT_STATUSES.includes(input.paymentStatus)) return "Choose a payment status.";
  if (cleanText(input.notes).length > MAX_NOTES) return `Keep the notes under ${MAX_NOTES} characters.`;
  return null;
}
