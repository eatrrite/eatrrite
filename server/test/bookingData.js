// Eat Rrite's starting settings, hours and services: the rows 001_initial.sql puts in the database.

export const SETTINGS = {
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

const window = (openTime, closeTime) => ({ id: `${openTime}-${closeTime}`, openTime, closeTime });
const day = (name, windows) => ({ day: name, isOpen: windows.length > 0, windows });
const WEEKDAY = [window("11:30", "14:00"), window("15:30", "17:30"), window("20:30", "21:30")];

export const DAYS = [
  day("monday", WEEKDAY),
  day("tuesday", WEEKDAY),
  day("wednesday", WEEKDAY),
  day("thursday", WEEKDAY),
  day("friday", []),
  day("saturday", [window("11:30", "14:30")]),
  day("sunday", [window("11:30", "13:00")]),
];

export function slotSource(taken = [], hidden = [], settings = SETTINGS) {
  return { days: DAYS, settings, taken, hidden };
}
