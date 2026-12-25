import { twoDigits } from "@/utils/twoDigits";

// Dates and clock times. Every date is India time written YYYY-MM-DD; every time is "HH:mm".

const IST_OFFSET_MINUTES = 330;
const IST_SHIFT_MS = IST_OFFSET_MINUTES * 60 * 1000;
const CLOCK = /^\s*(\d{1,2}):([0-5]\d)(?::[0-5]\d)?\s*([ap]m)?\s*$/i;

// "HH:mm" to minutes since midnight. Pass times that are already normalized.
export function toMinutes(time: string): number {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

// Minutes since midnight to "HH:mm".
export function toTime(minutes: number): string {
  return `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}`;
}

// A 12-hour clock hour to a 24-hour one. Null when the hour cannot be on a 12-hour clock.
function to24Hour(hour: number, meridiem: string | undefined): number | null {
  if (!meridiem) return hour;
  if (hour < 1 || hour > 12) return null;
  if (meridiem === "pm") return hour === 12 ? 12 : hour + 12;
  return hour === 12 ? 0 : hour;
}

// Normalizes "9:05", "09:05", "09:05:30" and "9:05 pm" to "HH:mm". Null when it is not a time.
export function parseClock(input: string): string | null {
  const match = CLOCK.exec(input);
  if (!match) return null;
  const hour = to24Hour(Number(match[1]), match[3]?.toLowerCase());
  if (hour === null || hour > 23) return null;
  return toTime(hour * 60 + Number(match[2]));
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
