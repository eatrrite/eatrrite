/** 5 to "05". */
export function twoDigits(value) {
  return String(value).padStart(2, "0");
}
