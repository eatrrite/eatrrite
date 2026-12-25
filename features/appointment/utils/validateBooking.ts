import type { BookingInput } from "@/features/appointment/types/booking";
import { isValidDate } from "@/utils/dateTime";
import { indianMobile } from "@/utils/phone";
import { cleanText, isEmail, type Checked } from "@/utils/validate";

const TIME = /^\d{2}:\d{2}$/;

// Checks the booking form. `services` is er_services.
export function validateBooking(body: Record<string, unknown>, services: string[]): Checked<BookingInput> {
  const name = cleanText(body.name);
  const email = cleanText(body.email).toLowerCase();
  const phone = indianMobile(cleanText(body.phone));
  const service = cleanText(body.service);
  const date = cleanText(body.date);
  const time = cleanText(body.time);
  if (!services.includes(service)) return { ok: false, error: "Please select a service." };
  if (name.length < 2 || name.length > 80) return { ok: false, error: "Please enter your full name." };
  if (!isEmail(email) || email.length > 120) return { ok: false, error: "Please enter a valid email address." };
  if (!phone) return { ok: false, error: "Please enter a valid 10-digit mobile number." };
  if (!isValidDate(date) || !TIME.test(time)) return { ok: false, error: "Select an available date and time to continue." };
  return { ok: true, data: { name, email, phone, service, date, time } };
}
