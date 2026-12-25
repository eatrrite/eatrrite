import { expect, test } from "bun:test";

import { WEEKDAYS } from "../utils/hours";
import { isWholeWeek, weekHasProblems } from "../utils/schedule";

const MORNING = { openTime: "11:30", closeTime: "14:00" };
const AFTERNOON = { openTime: "15:30", closeTime: "17:30" };

// A week that is open on Monday only
function weekWith(windows, isOpen = true) {
  return WEEKDAYS.map((day) => (day === "monday" ? { day, isOpen, windows } : { day, isOpen: false, windows: [] }));
}

test("an end before its start is a problem, and so is an overlap, in any order", () => {
  expect(weekHasProblems(weekWith([AFTERNOON, MORNING]))).toBe(false);
  expect(weekHasProblems(weekWith([{ ...MORNING, closeTime: "11:00" }]))).toBe(true);
  expect(weekHasProblems(weekWith([AFTERNOON, { ...MORNING, closeTime: "16:00" }]))).toBe(true);
});

test("windows may touch", () => {
  expect(weekHasProblems(weekWith([MORNING, { openTime: "14:00", closeTime: "15:00" }]))).toBe(false);
});

test("a closed day never has problems", () => {
  expect(weekHasProblems(weekWith([{ ...MORNING, closeTime: "11:00" }], false))).toBe(false);
});

test("a week needs every day once, with real times", () => {
  const week = weekWith([MORNING]);
  expect(isWholeWeek(week)).toBe(true);
  expect(isWholeWeek(undefined)).toBe(false);
  expect(isWholeWeek([])).toBe(false);
  expect(isWholeWeek([...week.slice(1), week[1]])).toBe(false);
  expect(isWholeWeek(weekWith([{ openTime: "25:00", closeTime: "26:00" }]))).toBe(false);
});
