import type { BookingSettings, Slot, SlotSource } from "@/features/appointment/types/slots";
import type { DaySchedule, Weekday, WorkingWindow } from "@/types/schedule";

// Eat Rrite's starting settings, hours and services: the rows 001_initial.sql puts in the database.

export const SETTINGS: BookingSettings = {
  meetingMinutes: 30,
  prepMinutes: 15,
  blockMinutes: 45,
  startStepMinutes: 15,
  holdMinutes: 15,
  bookingDaysAhead: 30,
  feeRupees: 800,
};

export const SERVICES = [
  "Complete Weight & Lifestyle Management",
  "Diabetes Management & Reversal",
  "Gut Health",
  "Female Hormone Health",
];

const window = (openTime: string, closeTime: string): WorkingWindow => ({ id: `${openTime}-${closeTime}`, openTime, closeTime });
const day = (name: Weekday, windows: WorkingWindow[]): DaySchedule => ({ day: name, isOpen: windows.length > 0, windows });
const WEEKDAY = [window("11:30", "14:00"), window("15:30", "17:30"), window("20:30", "21:30")];

export const DAYS: DaySchedule[] = [
  day("monday", WEEKDAY),
  day("tuesday", WEEKDAY),
  day("wednesday", WEEKDAY),
  day("thursday", WEEKDAY),
  day("friday", []),
  day("saturday", [window("11:30", "14:30")]),
  day("sunday", [window("11:30", "13:00")]),
];

export function slotSource(taken: Slot[] = [], hidden: Slot[] = [], settings = SETTINGS): SlotSource {
  return { days: DAYS, settings, taken, hidden };
}
