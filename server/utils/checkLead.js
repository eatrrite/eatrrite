import { isPhoneNumber } from "./phone";
import { isGender } from "./questionnaire";
import { cleanText, isEmail } from "./validate";

const MAX_TEXT = 200;

// Checks the lead form. Gives { lead } to save, or { error }. Only the name and phone are required.
// Phone numbers from outside India are fine: the admin may add clients from abroad
export function checkLead(input, ages) {
  const name = cleanText(input.name);
  const phone = cleanText(input.phone);
  const email = cleanText(input.email).toLowerCase();
  const profession = cleanText(input.profession);
  const address = cleanText(input.address);
  const age = input.age ?? null;
  const gender = input.gender ?? null;
  if (name.length < 2 || name.length > 80) return { error: "Enter the lead's full name." };
  if (!isPhoneNumber(phone)) return { error: "Enter a valid phone number." };
  if (email && (!isEmail(email) || email.length > 120)) return { error: "Enter a valid email address, or leave it empty." };
  if (age !== null && (!Number.isInteger(age) || age < ages.min || age > ages.max)) {
    return { error: `Enter an age between ${ages.min} and ${ages.max}, or leave it empty.` };
  }
  if (gender !== null && !isGender(gender)) return { error: "Choose Female or Male, or leave it empty." };
  if (profession.length > MAX_TEXT || address.length > MAX_TEXT) {
    return { error: `Keep the profession and address under ${MAX_TEXT} characters.` };
  }
  return { lead: { name, phone, age, gender, email: email || null, profession: profession || null, address: address || null } };
}
