const INDIAN_MOBILE = /^[6-9]\d{9}$/;

// The 10-digit Indian mobile in what a person typed, or null when there is none.
//   "98765 43210", "098765 43210" and "+91 98765 43210" → "9876543210"
export function indianMobile(phone) {
  const digits = phone.replace(/\D/g, "").replace(/^(0|91)(?=\d{10}$)/, "");
  return INDIAN_MOBILE.test(digits) ? digits : null;
}
