const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** A checked form: the clean data, or a message for the person who filled it in. */
export type Checked<T> = { ok: true; data: T } | { ok: false; error: string };

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

export function isEmail(value: string): boolean {
  return EMAIL.test(value);
}

// Trimmed text from a form field. Anything that is not text becomes "".
export function cleanText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}
