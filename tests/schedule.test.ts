import { expect, test } from "bun:test";
import { addWindow, changeWindow, closingChange, removeWindow, setDayOpen, windowProblems, weekHasProblems } from "@/features/admin/utils/schedule";
import type { DaySchedule } from "@/types/schedule";

const day: DaySchedule = {
  day: "monday",
  isOpen: true,
  windows: [{ id: "a", openTime: "11:30", closeTime: "14:00" }, { id: "b", openTime: "15:30", closeTime: "17:30" }],
};

test("moving a start past its end carries the end along", () => {
  expect(changeWindow(day, "a", { openTime: "14:30" }).windows[0]).toEqual({ id: "a", openTime: "14:30", closeTime: "15:30" });
});

test("an end before its start is a problem, and so is an overlap", () => {
  expect(windowProblems(changeWindow(day, "a", { closeTime: "11:00" }).windows)).toEqual({ a: "The end time must be after the start time." });
  expect(windowProblems(changeWindow(day, "a", { closeTime: "16:00" }).windows)).toEqual({ b: "This window overlaps the one before it." });
});

test("a closed day never has problems", () => {
  const broken = changeWindow(day, "a", { closeTime: "11:00" });
  expect(weekHasProblems([broken])).toBe(true);
  expect(weekHasProblems([setDayOpen(broken, false)])).toBe(false);
});

test("only closing a day or removing a window asks first", () => {
  expect(closingChange(day, setDayOpen(day, false))?.closesDay).toBe(true);
  expect(closingChange(day, removeWindow(day, "a"))?.closesDay).toBe(false);
  expect(closingChange(day, addWindow(day))).toBeNull();
});

test("a day opened for the first time gets one window", () => {
  expect(setDayOpen({ day: "friday", isOpen: false, windows: [] }, true).windows).toHaveLength(1);
});
