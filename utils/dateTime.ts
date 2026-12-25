import { twoDigits } from "@/utils/twoDigits";

// Dates and clock times. Every date is India time written YYYY-MM-DD; every time is "HH:mm".

const IST_OFFSET_MINUTES = 330;
const IST_SHIFT_MS = IST_OFFSET_MINUTES * 60 * 1000;

// "HH:mm" to minutes since midnight.
export function toMinutes(time: string): number {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

// Minutes since midnight to "HH:mm".
export function toTime(minutes: number): string {
  return `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}`;
}

// The current date and minute of day in India.
export function nowIst(): { date: string; minutes: number } {
  const now = new Date(Date.now() + IST_SHIFT_MS);
  return { date: now.toISOString().slice(0, 10), minutes: now.getUTCHours() * 60 + now.getUTCMinutes() };
}

// Today's date in India.
export function todayIst(): string {
  return nowIst().date;
}

// Adds days to a date.
export function addDays(date: string, days: number): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

// The day of the week: 0 for Sunday.
export function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

// True for a real calendar date written YYYY-MM-DD (not 2026-02-31).
export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const day = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(day.getTime())) return false; // month 13, day 45: not a date at all
  return day.toISOString().slice(0, 10) === date;
}

// "Mon, 9 Nov", for display.
export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

// "Tuesday, 10 November 2026", for messages.
export function formatLongDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// "11:30 AM", for display.
export function formatTime(time: string): string {
  const [hour, minute] = time.split(":").map(Number);
  const suffix = hour < 12 ? "AM" : "PM";
  return `${hour % 12 || 12}:${twoDigits(minute)} ${suffix}`;
}

// The India date of a stored timestamp ("2026-11-09T20:00:00Z" is 2026-11-10 in India).
export function istDateOf(timestamp: string): string {
  return new Date(new Date(timestamp).getTime() + IST_SHIFT_MS).toISOString().slice(0, 10);
}
