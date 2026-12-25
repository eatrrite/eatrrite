import { expect, test } from "bun:test";

import { appointmentTimeError } from "../utils/appointmentSlots";
import { appointmentMistake } from "../utils/checkAppointment";
import { checkLead } from "../utils/checkLead";
import { cleanIds } from "../utils/cleanIds";

const MONDAY = "2026-12-07";
const LEAD_ID = "11111111-1111-4111-8111-111111111111";
const CONFIG = {
  days: [{
    day: "monday",
    isOpen: true,
    windows: [{ openTime: "11:30", closeTime: "14:00" }, { openTime: "15:30", closeTime: "17:30" }],
  }],
  settings: { meetingMinutes: 30, blockMinutes: 45, startStepMinutes: 15, bookingDaysAhead: 30 },
};

function anAppointment(changes = {}) {
  return {
    id: "a1", leadId: LEAD_ID, date: MONDAY, time: "12:00", service: "Weight Loss", status: "upcoming", paymentStatus: "paid", ...changes,
  };
}

test("an appointment cannot overlap another, and a cancelled one frees its time", () => {
  const others = [anAppointment({ id: "b" }), anAppointment({ id: "c", time: "15:30", status: "cancelled" })];
  const problem = (time, status = "upcoming") => appointmentTimeError(anAppointment({ time, status }), CONFIG, others);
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

test("every field of the appointment form is checked", () => {
  const mistake = (changes) => appointmentMistake(anAppointment(changes), ["Weight Loss"]);
  expect(mistake({})).toBeNull();
  expect(mistake({ leadId: "l1" })).toBe("Choose a lead.");
  expect(mistake({ date: "2026-02-31" })).toBe("Choose a date and time.");
  expect(mistake({ time: undefined })).toBe("Choose a date and time.");
  expect(mistake({ service: "Other" })).toBe("Choose a service.");
  expect(mistake({ status: "done" })).toBe("Choose a status.");
  expect(mistake({ paymentStatus: "free" })).toBe("Choose a payment status.");
  expect(mistake({ notes: "x".repeat(5001) })).toContain("5000");
});

test("a lead needs only a name and a phone, and empty fields become null", () => {
  const { lead } = checkLead({ name: " Asha ", phone: "+44 20 7946 0958", email: "" }, { min: 13, max: 90 });
  expect(lead).toEqual({ name: "Asha", phone: "+44 20 7946 0958", email: null, age: null, gender: null, profession: null, address: null });
});

test("a wrong lead gives the message for the first mistake", () => {
  const error = (changes) => checkLead({ name: "Asha", phone: "9876543210", ...changes }, { min: 13, max: 90 }).error;
  expect(error({ name: "A" })).toContain("full name");
  expect(error({ phone: "12" })).toContain("phone number");
  expect(error({ email: "asha@" })).toContain("email");
  expect(error({ age: 12 })).toContain("between 13 and 90");
  expect(error({ age: "30" })).toContain("between 13 and 90");
  expect(error({ gender: "x" })).toContain("Female or Male");
  expect(error({ address: "x".repeat(201) })).toContain("200");
});

test("bulk actions take 1 to 1000 real ids, each once", () => {
  const ids = Array.from({ length: 1001 }, () => crypto.randomUUID());
  expect(cleanIds([LEAD_ID, LEAD_ID, "bad"])).toEqual({ ids: [LEAD_ID] });
  expect(cleanIds(undefined)).toEqual({ error: "Nothing selected." });
  expect(cleanIds(ids.slice(1)).ids).toHaveLength(1000);
  expect(cleanIds(ids).error).toBe("Select at most 1000 at a time.");
});
