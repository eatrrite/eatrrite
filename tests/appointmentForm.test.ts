import { expect, test } from "bun:test";
import { appointmentTimeError } from "@/features/admin/utils/appointmentSlots";
import { missingBasics, startValues, timeChoices } from "@/features/admin/utils/appointmentForm";
import type { AppointmentStatus } from "@/types/appointment";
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
  const old = anAppointment({ time: "18:00" });
  expect(timeChoices(MONDAY, CONFIG, [old], old)).toContain("18:00");
  expect(timeChoices("2026-12-14", CONFIG, [old], old)).not.toContain("18:00");
});

test("a closed day offers no times", () => {
  expect(timeChoices(FRIDAY, CONFIG, [], null)).toEqual([]);
});

test("an appointment cannot overlap another, and a cancelled one frees its time", () => {
  const others = [anAppointment({ id: "b" }), anAppointment({ id: "c", time: "15:30", status: "cancelled" })];
  const problem = (time: string, status: AppointmentStatus = "upcoming") => appointmentTimeError(anAppointment({ time, status }), CONFIG, others);
  expect(problem("12:30")).toContain("already uses this time");
  expect(problem("12:45")).toBeNull();
  expect(problem("15:30")).toBeNull();
  expect(problem("10:00")).toContain("working hours");
  expect(problem("12:30", "cancelled")).toBeNull();
});

test("an edit may keep an old time outside the hours, unless someone else has it now", () => {
  const old = anAppointment({ time: "10:00" });
  expect(appointmentTimeError(old, CONFIG, [old], old)).toBeNull();
  expect(appointmentTimeError(old, CONFIG, [old, anAppointment({ id: "b", time: "10:00" })], old)).toContain("already uses this time");
});
