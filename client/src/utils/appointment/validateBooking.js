import { isValidDate } from "@/utils/shared/dateTime";
import { indianMobile } from "@/utils/shared/phone";
import { cleanText, isEmail } from "@/utils/shared/validate";

const TIME = /^\d{2}:\d{2}$/;

// Checks the booking form. `services` is the list from the API.
export function validateBooking(body, services) {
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
