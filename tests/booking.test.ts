import { expect, test } from "bun:test";
import { validateBooking } from "@/features/appointment/utils/validateBooking";
import { SERVICES } from "./bookingData";

const FORM = { name: "Asha Rao", email: "A@B.com", phone: "+91 98123 45670", service: SERVICES[2], date: "2026-11-10", time: "12:00" };

test("a good form comes back clean", () => {
  expect(validateBooking(FORM, SERVICES)).toEqual({ ok: true, data: { ...FORM, email: "a@b.com", phone: "9812345670" } });
});

test("each wrong field has its own message", () => {
  const errorFor = (changes: Record<string, unknown>) => {
    const checked = validateBooking({ ...FORM, ...changes }, SERVICES);
    return checked.ok ? null : checked.error;
  };
  expect(errorFor({ service: "Another service" })).toBe("Please select a service.");
  expect(errorFor({ name: "A" })).toBe("Please enter your full name.");
  expect(errorFor({ email: "asha" })).toBe("Please enter a valid email address.");
  expect(errorFor({ phone: "12345" })).toBe("Please enter a valid 10-digit mobile number.");
  expect(errorFor({ date: "2026-02-31" })).toBe("Select an available date and time to continue.");
  expect(errorFor({ time: undefined })).toBe("Select an available date and time to continue.");
});
