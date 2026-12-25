import type { EnquiryInput } from "@/features/contact/types/enquiry";
import { indianMobile } from "@/utils/phone";
import { cleanText, isEmail, type Checked } from "@/utils/validate";

const MAX = { name: 80, email: 120, city: 60, program: 80, message: 1000 };

// Checks the contact form. Runs on the server, even though the form checks the same things first.
export function validateEnquiry(body: Record<string, unknown>): Checked<EnquiryInput> {
  const name = cleanText(body.name);
  const email = cleanText(body.email).toLowerCase();
  const phone = indianMobile(cleanText(body.phone));
  const city = cleanText(body.city);
  const program = cleanText(body.program);
  const message = cleanText(body.message);
  if (body.consent !== true) return { ok: false, error: "Please tick the consent box." };
  if (name.length < 2 || name.length > MAX.name) return { ok: false, error: "Please enter your full name." };
  if (!phone) return { ok: false, error: "Please enter a valid 10-digit mobile number." };
  if (email && (!isEmail(email) || email.length > MAX.email)) return { ok: false, error: "Please enter a valid email address, or leave it empty." };
  if (city.length > MAX.city) return { ok: false, error: "Please shorten the city name." };
  if (!program || program.length > MAX.program) return { ok: false, error: "Please choose a program." };
  if (message.length > MAX.message) return { ok: false, error: `Please keep your message under ${MAX.message} characters.` };
  return { ok: true, data: { name, email, phone, city, program, message } };
}
