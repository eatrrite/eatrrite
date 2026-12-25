const INDIAN_MOBILE = /^[6-9]\d{9}$/;
// Any phone number, Indian or not, as the admin types it: "+44 20 7946 0958".
const PHONE = /^\+?[\d\s()-]{7,20}$/;

// The 10-digit Indian mobile in what a person typed, or null when there is none.
//   "98765 43210", "098765 43210" and "+91 98765 43210" → "9876543210"
export function indianMobile(phone: string): string | null {
  const digits = phone.replace(/\D/g, "").replace(/^(0|91)(?=\d{10}$)/, "");
  return INDIAN_MOBILE.test(digits) ? digits : null;
}

// A number as WhatsApp needs it: country code and digits, no "+" or spaces. Only Indian mobiles for now.
export function whatsAppNumber(phone: string): string | null {
  const mobile = indianMobile(phone);
  return mobile ? `91${mobile}` : null;
}

export function isPhoneNumber(phone: string): boolean {
  return PHONE.test(phone);
}
