import { expect, test } from "bun:test";
import { hoursNote, weekdayName } from "@/features/appointment/utils/hours";
import { openDays, openTimes, slotError } from "@/features/appointment/utils/slots";
import { DAYS, SETTINGS, slotSource } from "./bookingData";

const MON = "2026-11-09";
const FRI = "2026-11-13";
const SAT = "2026-11-14";
const SUN = "2026-11-15";
const now = { date: MON, minutes: 10 * 60 };
const at = (date: string, time: string) => ({ date, time });

const times = (date: string, source = slotSource()) => openTimes(date, source, { now });
const errorCode = (date: string, time: string, source = slotSource(), when = now) => slotError(at(date, time), source, { now: when })?.code ?? null;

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

test("a past time and a hidden slot are not offered", () => {
  const noon = openTimes(MON, slotSource([], [at(MON, "13:00")]), { now: { date: MON, minutes: 12 * 60 } });
  expect(noon).not.toContain("12:00");
  expect(noon).toContain("12:15");
  expect(noon).not.toContain("13:00");
});

test("why a slot cannot be booked", () => {
  expect(errorCode(MON, "12:00")).toBeNull();
  expect(errorCode("2026-02-31", "12:00")).toBe("invalid-date");
  expect(errorCode(MON, "11:40")).toBe("not-offered");
  expect(errorCode(MON, "nonsense")).toBe("not-offered");
  expect(errorCode(FRI, "12:00")).toBe("not-offered");
  expect(errorCode(MON, "12:00", slotSource([], [at(MON, "12:00")]))).toBe("not-offered");
  expect(errorCode(MON, "11:30", slotSource(), { date: MON, minutes: 12 * 60 })).toBe("past");
  expect(errorCode(MON, "12:15", slotSource([at(MON, "12:00")]))).toBe("taken");
});

test("booking is open from today to 30 days ahead", () => {
  expect(errorCode("2026-12-09", "12:00")).toBeNull();
  expect(errorCode("2026-12-10", "12:00")).toBe("out-of-window");
  expect(errorCode("2026-11-08", "12:00")).toBe("out-of-window");
  const dates = Object.keys(openDays(slotSource(), now));
  expect(dates[0]).toBe(MON);
  expect(dates.at(-1)).toBe("2026-12-09");
  expect(dates).not.toContain(FRI);
});

test("the admin may use past, hidden and far dates, but never a taken or closed time", () => {
  const source = slotSource([at(MON, "12:00")], [at(MON, "13:00")]);
  const later = { isAdmin: true, now: { date: "2027-01-01", minutes: 0 } };
  expect(slotError(at(MON, "13:00"), source, later)).toBeNull();
  expect(slotError(at(MON, "12:30"), source, later)?.code).toBe("taken");
  expect(slotError(at(MON, "10:00"), source, later)?.code).toBe("not-offered");
});

test("the settings in the database change the slots", () => {
  const longer = { ...SETTINGS, meetingMinutes: 60, blockMinutes: 75 };
  expect(times(MON, slotSource([], [], longer))).toContain("13:00");
  expect(times(MON, slotSource([], [], longer))).not.toContain("13:15");
});

test("weekday names, and the hours in words", () => {
  expect(weekdayName(SUN)).toBe("sunday");
  expect(weekdayName(MON)).toBe("monday");
  expect(hoursNote(DAYS)).toBe(
    "Mon–Thu 11:30 AM–2:00 PM, 3:30 PM–5:30 PM, 8:30 PM–9:30 PM · Fri unavailable · Sat 11:30 AM–2:30 PM · Sun 11:30 AM–1:00 PM",
  );
});
