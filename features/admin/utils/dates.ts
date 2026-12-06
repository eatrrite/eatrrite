import { endOfDay, endOfMonth, endOfWeek, format, isValid, parseISO, startOfDay, startOfMonth, startOfWeek } from "date-fns";
import type { DateRange } from "react-day-picker";
import type { AppointmentDateFilter } from "@/features/admin/types/appointments";
import { nowIst } from "@/features/appointment/utils/time";

// Dates and times as the admin screens show and filter them.

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** "Now" in India as a local date-time string (no offset), for the dashboard, lists and calendar. */
export function adminNow(): string {
  const { date, minutes } = nowIst();
  return `${date}T${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:00`;
}

/** "2026-12-07" to a Date, or undefined when empty or not a date. */
export function parseDateValue(value: string): Date | undefined {
  if (!value) return undefined;
  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : undefined;
}

/** A Date to "2026-12-07". */
export function toDateValue(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/** "December 7th 2026", or "Pick a date" when there is none. */
export function formatDateLabel(value: string): string {
  const date = parseDateValue(value);
  if (!date) return "Pick a date";
  return format(date, "MMMM do yyyy");
}

/** "14:30" to "2:30 PM". Anything that is not a time is shown as it is. */
export function formatTimeLabel(value: string): string {
  const [hourText, minuteText] = value.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return value;
  const period = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${pad(minute)} ${period}`;
}

/** Every half hour of the day as "HH:mm", for the time pickers. */
export const HALF_HOUR_SLOTS: string[] = Array.from({ length: 48 }, (_, index) => `${pad(Math.floor(index / 2))}:${index % 2 ? "30" : "00"}`);

/**
 * True when the day falls inside the picked range (whole days, both ends included). No range
 * picked: always true. Takes a date ("2026-11-19") or a timestamp.
 */
export function isInDateRange(value: string, range: DateRange | undefined): boolean {
  if (!range?.from) return true;
  const day = parseISO(value);
  return day >= startOfDay(range.from) && day <= endOfDay(range.to ?? range.from);
}

/** The list date presets (All dates, Today, This week, This month); weeks start on Monday. */
export function matchesDatePreset(dateValue: string, filter: AppointmentDateFilter, reference: Date): boolean {
  if (filter === "all") return true;
  const date = parseISO(dateValue);
  if (filter === "today") return date >= startOfDay(reference) && date <= endOfDay(reference);
  if (filter === "this-week") {
    return date >= startOfWeek(reference, { weekStartsOn: 1 }) && date <= endOfWeek(reference, { weekStartsOn: 1 });
  }
  return date >= startOfMonth(reference) && date <= endOfMonth(reference);
}
