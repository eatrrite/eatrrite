import { DAYS, SETTINGS } from "@/../test/bookingData";

// Made-up records for the admin tests.

export const MONDAY = "2026-12-07";
export const FRIDAY = "2026-12-11"; // closed

export const CONFIG = { days: DAYS, services: ["Weight Loss"], settings: SETTINGS };

export function anAppointment(changes = {}) {
  return {
    id: "a1", leadId: "l1", leadName: "Asha", date: MONDAY, time: "12:00", service: "Weight Loss", status: "upcoming",
    paymentStatus: "paid", answered: false, createdAt: "2026-12-01T10:00:00Z", updatedAt: "2026-12-01T10:00:00Z", ...changes,
  };
}
