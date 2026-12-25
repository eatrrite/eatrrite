import type { DaySchedule, Weekday, WorkingWindow } from "@/types/schedule";
import { formatTime, weekdayOf } from "@/utils/dateTime";

// The working hours in words, and the day names they are stored under.

// Monday first.
export const WEEKDAYS: Weekday[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export function weekdayName(date: string): Weekday {
  return WEEKDAYS[(weekdayOf(date) + 6) % 7]; // weekdayOf counts from Sunday
}

// "11:30 AM–2:00 PM, 3:30 PM–5:30 PM", or "unavailable" for a closed day.
function windowsText(windows: WorkingWindow[]): string {
  if (windows.length === 0) return "unavailable";
  return windows.map((window) => `${formatTime(window.openTime)}–${formatTime(window.closeTime)}`).join(", ");
}

// "Mon", "Tue".
function shortName(day: Weekday): string {
  return day[0].toUpperCase() + day.slice(1, 3);
}

// "Mon–Thu" for days in a row, "Fri" for one.
function daysLabel(first: Weekday, last: Weekday): string {
  return first === last ? shortName(first) : `${shortName(first)}–${shortName(last)}`;
}

// "Mon–Thu 11:30 AM–2:00 PM, … · Fri unavailable · Sat …": days in a row with the same hours share one label.
export function hoursNote(days: DaySchedule[]): string {
  const runs: { first: Weekday; last: Weekday; hours: string }[] = [];
  for (const { day, windows } of days) {
    const hours = windowsText(windows);
    const previous = runs.at(-1);
    if (previous?.hours === hours) runs[runs.length - 1] = { ...previous, last: day };
    else runs.push({ first: day, last: day, hours });
  }
  return runs.map((run) => `${daysLabel(run.first, run.last)} ${run.hours}`).join(" · ");
}
