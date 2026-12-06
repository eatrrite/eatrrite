import { addDays, eachDayOfInterval, endOfWeek, format, isSameDay, isSameMonth, isSameYear, startOfMonth, startOfWeek } from "date-fns";
import { APPOINTMENT_STATUS_DOT_TONE, STATUS_DOT_CLASS } from "@/features/admin/constants/calendar";
import type { StatusTone } from "@/features/admin/constants/styles";
import type { CalendarMonthCell, CalendarWeekDay } from "@/features/admin/types/calendar";
import { toDateValue } from "@/features/admin/utils/dates";
import type { Appointment } from "@/types/appointment";

// The Calendar's month and week grids, and which appointments fall on each day.

/** Appointments grouped by date ("2026-12-07"). */
export function groupAppointmentsByDate(appointments: Appointment[]): Map<string, Appointment[]> {
  const byDate = new Map<string, Appointment[]>();
  for (const item of appointments) {
    byDate.set(item.date, [...(byDate.get(item.date) ?? []), item]);
  }
  return byDate;
}

export function appointmentsOnDate(byDate: Map<string, Appointment[]>, dateKey: string): Appointment[] {
  return byDate.get(dateKey) ?? [];
}

/** One dot class per appointment on the day, ordered by status so the dots read the same every time. */
export function dayDotClasses(appointments: Appointment[]): string[] {
  const order = Object.keys(STATUS_DOT_CLASS) as StatusTone[];
  const tones = appointments.map((item) => APPOINTMENT_STATUS_DOT_TONE[item.status]);
  return tones.sort((a, b) => order.indexOf(a) - order.indexOf(b)).map((tone) => STATUS_DOT_CLASS[tone]);
}

/** Always six weeks (42 days), Sunday first, covering the given month. */
export function buildMonthCells(month: Date, selected: Date, today: Date): CalendarMonthCell[] {
  const start = startOfWeek(startOfMonth(month));
  return eachDayOfInterval({ start, end: addDays(start, 41) }).map((date) => ({
    date,
    dateKey: toDateValue(date),
    dayNumber: date.getDate(),
    inCurrentMonth: isSameMonth(date, month),
    isToday: isSameDay(date, today),
    isSelected: isSameDay(date, selected),
  }));
}

/** "December 2026". */
export function formatMonthTitle(month: Date): string {
  return format(month, "MMMM yyyy");
}

/** The Sunday-first week containing `cursor`. */
export function buildWeekDays(cursor: Date, selected: Date, today: Date): CalendarWeekDay[] {
  return eachDayOfInterval({ start: startOfWeek(cursor), end: endOfWeek(cursor) }).map((date) => ({
    date,
    dateKey: toDateValue(date),
    dayNumber: date.getDate(),
    weekdayShort: format(date, "EEE"),
    isToday: isSameDay(date, today),
    isSelected: isSameDay(date, selected),
  }));
}

/** "12 – 18 Oct 2026", "28 Sep – 4 Oct 2026" or "28 Dec 2026 – 3 Jan 2027". */
export function formatWeekTitle(cursor: Date): string {
  const start = startOfWeek(cursor);
  const end = endOfWeek(cursor);
  const endText = format(end, "d MMM yyyy");
  if (isSameMonth(start, end)) return `${format(start, "d")} – ${endText}`;
  if (isSameYear(start, end)) return `${format(start, "d MMM")} – ${endText}`;
  return `${format(start, "d MMM yyyy")} – ${endText}`;
}
