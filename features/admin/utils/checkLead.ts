import { isGender } from "@/features/appointment/utils/questionnaire";
import type { LeadInput } from "@/types/lead";
import { isPhoneNumber } from "@/utils/phone";
import { cleanText, isEmail, type Checked } from "@/utils/validate";

const MAX_TEXT = 200;

// Checks a lead before it is saved. Only the name and phone are required. Numbers from outside
// India are fine here: the admin may add clients from abroad.
export function checkLead(input: LeadInput, ages: { min: number; max: number }): Checked<LeadInput> {
  const name = cleanText(input.name);
  const phone = cleanText(input.phone);
  const email = cleanText(input.email).toLowerCase();
  const profession = cleanText(input.profession);
  const address = cleanText(input.address);
  const age = input.age ?? undefined;
  const gender = input.gender ?? undefined;
  if (name.length < 2 || name.length > 80) return { ok: false, error: "Enter the lead's full name." };
  if (!isPhoneNumber(phone)) return { ok: false, error: "Enter a valid phone number." };
  if (email && (!isEmail(email) || email.length > 120)) return { ok: false, error: "Enter a valid email address, or leave it empty." };
  if (age !== undefined && (!Number.isInteger(age) || age < ages.min || age > ages.max)) {
    return { ok: false, error: `Enter an age between ${ages.min} and ${ages.max}, or leave it empty.` };
  }
  if (gender !== undefined && !isGender(gender)) return { ok: false, error: "Choose Female or Male, or leave it empty." };
  if (profession.length > MAX_TEXT || address.length > MAX_TEXT) return { ok: false, error: `Keep the profession and address under ${MAX_TEXT} characters.` };
  return { ok: true, data: { name, phone, age, gender, email: email || undefined, profession: profession || undefined, address: address || undefined } };
}
