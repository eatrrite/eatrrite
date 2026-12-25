import { endOfDay, endOfMonth, endOfWeek, format, isValid, parseISO, startOfDay, startOfMonth, startOfWeek } from "date-fns";
import { nowIst, toTime } from "@/utils/shared/dateTime";

// Dates and times as the admin screens show and filter them.

/** "Now" in India as a local date-time string (no offset), for the dashboard, lists and calendar. */
export function adminNow() {
  const { date, minutes } = nowIst();
  return `${date}T${toTime(minutes)}:00`;
}

/** "2026-12-07" to a Date, or undefined when empty or not a date. */
export function parseDateValue(value) {
  if (!value) return undefined;
  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : undefined;
}

/** A Date to "2026-12-07". */
export function toDateValue(date) {
  return format(date, "yyyy-MM-dd");
}

/** "December 7th 2026", or "Pick a date" when there is none. */
export function formatDateLabel(value) {
  const date = parseDateValue(value);
  if (!date) return "Pick a date";
  return format(date, "MMMM do yyyy");
}

/**
 * True when the day falls inside the picked range (whole days, both ends included). No range
 * picked: always true. Takes a date ("2026-11-19") or a timestamp.
 */
export function isInDateRange(value, range) {
  if (!range?.from) return true;
  const day = parseISO(value);
  return day >= startOfDay(range.from) && day <= endOfDay(range.to ?? range.from);
}

/** The list date presets (All dates, Today, This week, This month); weeks start on Monday. */
export function matchesDatePreset(dateValue, filter, reference) {
  if (filter === "all") return true;
  const date = parseISO(dateValue);
  if (filter === "today") return date >= startOfDay(reference) && date <= endOfDay(reference);
  if (filter === "this-week") {
    return date >= startOfWeek(reference, { weekStartsOn: 1 }) && date <= endOfWeek(reference, { weekStartsOn: 1 });
  }
  return date >= startOfMonth(reference) && date <= endOfMonth(reference);
}
