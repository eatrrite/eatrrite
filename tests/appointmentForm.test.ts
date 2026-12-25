import { expect, test } from "bun:test";
import { missingBasics, startValues, timeChoices } from "@/features/admin/utils/appointmentForm";
import { anAppointment, CONFIG, FRIDAY, MONDAY } from "./adminRecords";

const LEAD = { id: "l1", name: "Asha", phone: "9876543210", appointmentCount: 0, createdAt: "", updatedAt: "" };

test("a new appointment starts upcoming, due, with the first lead and the picked slot", () => {
  const values = startValues(null, [LEAD], { date: MONDAY, time: "12:00" });
  expect(values).toEqual({ leadId: "l1", date: MONDAY, time: "12:00", service: "", status: "upcoming", paymentStatus: "due" });
  expect(missingBasics(values)).toEqual(["service"]);
});

test("without leads the lead is still needed", () => {
  expect(missingBasics(startValues(null, []))).toEqual(["lead", "date", "time", "service"]);
});

test("an edit starts from the saved appointment", () => {
  expect(missingBasics(startValues(anAppointment(), [LEAD]))).toEqual([]);
});

test("times taken by other appointments are not offered", () => {
  const times = timeChoices(MONDAY, CONFIG, [anAppointment()], null);
  expect(times).toContain("12:45");
  expect(times).not.toContain("12:00");
  expect(times).not.toContain("12:30");
});

test("an edit keeps its own time, even one the hours no longer offer", () => {
  const old = anAppointment({ time: "17:00" });
  expect(timeChoices(MONDAY, CONFIG, [old], old)).toContain("17:00");
  expect(timeChoices("2026-12-14", CONFIG, [old], old)).not.toContain("17:00");
});

test("a closed day offers no times", () => {
  expect(timeChoices(FRIDAY, CONFIG, [], null)).toEqual([]);
});
