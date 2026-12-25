const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isUuid(value) {
  return typeof value === "string" && UUID.test(value);
}

export function isEmail(value) {
  return EMAIL.test(value);
}

// Trimmed text from a form field. Anything that is not text becomes "".
export function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}
