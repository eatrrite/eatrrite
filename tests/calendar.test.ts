import { expect, test } from "bun:test";
import { calendarTitle, moveDate, viewFromAddress } from "@/features/admin/utils/calendar";
import { placeAppointments } from "@/features/admin/utils/calendarOverlap";
import { timelineSpan } from "@/features/admin/utils/calendarTimeline";
import { anAppointment } from "./adminRecords";

const columns = (times: string[]) =>
  placeAppointments(times.map((time, index) => anAppointment({ id: `a${index}`, time })), 45).map(({ place }) => `${place.col + 1}/${place.cols}`);

test("a lone appointment has the full width", () => {
  expect(columns(["12:00"])).toEqual(["1/1"]);
});

test("appointments that only touch do not share the width", () => {
  expect(columns(["12:00", "12:45"])).toEqual(["1/1", "1/1"]);
});

test("overlapping appointments sit side by side, and a freed column is used again", () => {
  expect(columns(["12:00", "12:30", "12:45"])).toEqual(["1/2", "2/2", "1/2"]);
});

test("times outside the calendar's hours are left out or cut", () => {
  expect(timelineSpan("09:00", 45)).toBeNull();
  expect(timelineSpan("22:00", 45)).toBeNull();
  expect(timelineSpan("21:30", 45)?.heightPx).toBe(32);
});

test("the arrows move by the view's length", () => {
  const date = new Date(2026, 11, 31);
  expect(moveDate(date, "month", 1)).toEqual(new Date(2027, 0, 31));
  expect(moveDate(date, "week", -1)).toEqual(new Date(2026, 11, 24));
  expect(calendarTitle(date, "week")).toBe("27 Dec 2026 – 2 Jan 2027");
});

test("an unknown view in the address opens the month", () => {
  expect(viewFromAddress("day")).toBe("day");
  expect(viewFromAddress("year")).toBe("month");
  expect(viewFromAddress(null)).toBe("month");
});
