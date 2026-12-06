import { DEFAULT_BOOKING_SETTINGS } from "@/features/appointment/constants/appointment-settings";
import { EATRRITE_AVAILABLE_TIMES } from "@/features/appointment/constants/eatrrite-available-times";
import type { DaySchedule, Weekday } from "@/types/schedule";
import type { BookingSettings, SlotWindow, TimeWindow, WeeklyHours } from "@/features/appointment/types/slots";
import { displayTime, parseClock, toMinutes, weekdayOf } from "@/features/appointment/utils/time";

// Working hours: which windows a day has, the hours note, and the admin schedule's shape.

// Monday first, as in the PHP site.
export const WEEKDAYS: Weekday[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

// Date.getUTCDay() order: Sunday is 0.
const BY_UTC_DAY: Weekday[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

// Ids of the schedule page's windows: "mon_1", "mon_2".
const SHORT: Record<Weekday, string> = {
  monday: "mon",
  tuesday: "tue",
  wednesday: "wed",
  thursday: "thu",
  friday: "fri",
  saturday: "sat",
  sunday: "sun",
};

export function weekdayName(date: string): Weekday {
  return BY_UTC_DAY[weekdayOf(date)];
}

// A window needs two readable times, the second after the first.
function isValidWindow(window: TimeWindow): boolean {
  const start = parseClock(window.start);
  const end = parseClock(window.end);
  if (start === null || end === null) return false;
  return toMinutes(end) > toMinutes(start);
}

// The working windows of a date, in minutes, with the limits the rules put on them.
export function windowsFor(
  date: string,
  weekly: WeeklyHours = EATRRITE_AVAILABLE_TIMES,
  settings: BookingSettings = DEFAULT_BOOKING_SETTINGS,
): SlotWindow[] {
  return weekly[weekdayName(date)].filter(isValidWindow).map((window) => {
    const start = toMinutes(parseClock(window.start) ?? window.start);
    const end = toMinutes(parseClock(window.end) ?? window.end);
    return { start, end, latestStart: end - settings.meetingMinutes, capacityEnd: end + settings.prepMinutes };
  });
}

// "11:30 AM–2:00 PM, 3:30 PM–5:30 PM", or "unavailable" for a closed day.
function windowsText(windows: TimeWindow[]): string {
  if (windows.length === 0) return "unavailable";
  return windows.map((window) => `${displayTime(window.start)}–${displayTime(window.end)}`).join(", ");
}

// "Mon", "Tue".
function shortName(day: Weekday): string {
  return day[0].toUpperCase() + day.slice(1, 3);
}

// "Mon–Thu" for three or more days in a row, "Sat–Sun" for two, "Fri" for one.
function daysLabel(days: Weekday[]): string {
  if (days.length > 2) return `${shortName(days[0])}–${shortName(days[days.length - 1])}`;
  return days.map(shortName).join("–");
}

// "Mon–Thu 11:30 AM–2:00 PM, … · Fri unavailable · Sat …": days in a row with the same hours share one label.
export function hoursNote(weekly: WeeklyHours = EATRRITE_AVAILABLE_TIMES): string {
  const runs: { days: Weekday[]; hours: string }[] = [];
  for (const day of WEEKDAYS) {
    const hours = windowsText(weekly[day]);
    const last = runs[runs.length - 1];
    if (last && last.hours === hours) last.days.push(day);
    else runs.push({ days: [day], hours });
  }
  return runs.map((run) => `${daysLabel(run.days)} ${run.hours}`).join(" · ");
}

// Working hours as the schedule page edits them: one card per day, windows with ids.
export function weeklyToSchedule(weekly: WeeklyHours): DaySchedule[] {
  return WEEKDAYS.map((day) => ({
    day,
    isOpen: weekly[day].length > 0,
    slots: weekly[day].map((window, index) => ({
      id: `${SHORT[day]}_${index + 1}`,
      openTime: window.start,
      closeTime: window.end,
    })),
  }));
}

// Back to the plain weekly hours the slot rules read. A closed day, or a window
// that ends before it starts, offers no times.
export function scheduleToWeekly(days: DaySchedule[]): WeeklyHours {
  const weekly: WeeklyHours = { monday: [], tuesday: [], wednesday: [], thursday: [], friday: [], saturday: [], sunday: [] };
  for (const { day, isOpen, slots } of days) {
    if (!isOpen) continue;
    weekly[day] = slots.map((slot) => ({ start: slot.openTime, end: slot.closeTime })).filter(isValidWindow);
  }
  return weekly;
}
