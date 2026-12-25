import { addDays, addMonths, addWeeks, eachDayOfInterval, endOfWeek, format, isSameMonth, isSameYear, startOfMonth, startOfWeek } from "date-fns";
import { APPOINTMENT_STATUS_DOT_TONE, CALENDAR_VIEWS, STATUS_DOT_CLASS } from "@/features/admin/constants/calendar";
import type { StatusTone } from "@/features/admin/constants/styles";
import type { CalendarView } from "@/features/admin/types/calendar";
import { toDateValue } from "@/features/admin/utils/dates";
import type { Appointment } from "@/types/appointment";

// The Calendar's month and week grids, and which appointments fall on each day.

/** `?view=day` (or week) opens that view; a missing or unknown value opens the month. */
export function viewFromAddress(value: string | null): CalendarView {
  return CALENDAR_VIEWS.find((option) => option.value === value)?.value ?? "month";
}

export function appointmentsOnDate(appointments: Appointment[], date: Date): Appointment[] {
  const dateKey = toDateValue(date);
  return appointments.filter((item) => item.date === dateKey);
}

/** One dot class per appointment on the day, ordered by status so the dots read the same every time. */
export function dayDotClasses(appointments: Appointment[]): string[] {
  const order = Object.keys(STATUS_DOT_CLASS) as StatusTone[];
  const tones = appointments.map((item) => APPOINTMENT_STATUS_DOT_TONE[item.status]);
  return tones.sort((a, b) => order.indexOf(a) - order.indexOf(b)).map((tone) => STATUS_DOT_CLASS[tone]);
}

/** Always six weeks (42 days), Sunday first, covering the date's month. */
export function monthDays(date: Date): Date[] {
  const start = startOfWeek(startOfMonth(date));
  return eachDayOfInterval({ start, end: addDays(start, 41) });
}

/** The Sunday-first week containing the date. */
export function weekDays(date: Date): Date[] {
  return eachDayOfInterval({ start: startOfWeek(date), end: endOfWeek(date) });
}

/** The date one month, week or day back (-1) or forward (1). */
export function moveDate(date: Date, view: CalendarView, step: -1 | 1): Date {
  if (view === "month") return addMonths(date, step);
  if (view === "week") return addWeeks(date, step);
  return addDays(date, step);
}

/** "12 – 18 Oct 2026", "28 Sep – 4 Oct 2026" or "28 Dec 2026 – 3 Jan 2027". */
function weekTitle(date: Date): string {
  const start = startOfWeek(date);
  const end = endOfWeek(date);
  const endText = format(end, "d MMM yyyy");
  if (isSameMonth(start, end)) return `${format(start, "d")} – ${endText}`;
  if (isSameYear(start, end)) return `${format(start, "d MMM")} – ${endText}`;
  return `${format(start, "d MMM yyyy")} – ${endText}`;
}

/** "December 2026", "12 – 18 Oct 2026" or "Friday, 25 December 2026". */
export function calendarTitle(date: Date, view: CalendarView): string {
  if (view === "month") return format(date, "MMMM yyyy");
  if (view === "week") return weekTitle(date);
  return format(date, "EEEE, d MMMM yyyy");
}
