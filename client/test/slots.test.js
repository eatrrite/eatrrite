import { expect, test } from "bun:test";
import { hoursNote, weekdayName } from "@/utils/appointment/hours";
import { openTimes } from "@/utils/appointment/slots";
import { DAYS, SETTINGS, slotSource } from "@/../test/bookingData";

const MON = "2026-11-09";
const FRI = "2026-11-13";
const SAT = "2026-11-14";
const SUN = "2026-11-15";
const at = (date, time) => ({ date, time });
const times = (date, source = slotSource()) => openTimes(date, source);


test("a start every 15 minutes, the last one 30 minutes before closing", () => {
  const monday = times(MON);
  expect(monday).toHaveLength(9 + 7 + 3);
  expect(monday[0]).toBe("11:30");
  expect(monday).toContain("13:30");
  expect(monday).not.toContain("13:45");
  expect(monday.at(-1)).toBe("21:00");
  expect(times(SAT).at(-1)).toBe("14:00");
  expect(times(SUN).at(-1)).toBe("12:30");
});

test("a closed day and an unreadable date offer nothing", () => {
  expect(times(FRI)).toEqual([]);
  expect(times("")).toEqual([]);
});

test("a booking blocks 45 minutes on both sides; touching it is fine", () => {
  const free = times(MON, slotSource([at(MON, "12:15")]));
  for (const time of ["11:45", "12:00", "12:15", "12:30", "12:45"]) expect(free).not.toContain(time);
  expect(free).toContain("11:30");
  expect(free).toContain("13:00");
  expect(times(MON, slotSource([at(SAT, "12:00")]))).toContain("12:00");
});

test("the settings in the database change the slots", () => {
  const longer = { ...SETTINGS, meetingMinutes: 60, blockMinutes: 75 };
  expect(times(MON, slotSource([], longer))).toContain("13:00");
  expect(times(MON, slotSource([], longer))).not.toContain("13:15");
});

test("weekday names, and the hours in words", () => {
  expect(weekdayName(SUN)).toBe("sunday");
  expect(weekdayName(MON)).toBe("monday");
  expect(hoursNote(DAYS)).toBe(
    "Mon–Thu 11:30 AM–2:00 PM, 3:30 PM–5:30 PM, 8:30 PM–9:30 PM · Fri unavailable · Sat 11:30 AM–2:30 PM · Sun 11:30 AM–1:00 PM",
  );
});
