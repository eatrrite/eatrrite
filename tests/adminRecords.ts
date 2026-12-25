import type { BookingConfig } from "@/features/admin/types/appointments";
import type { Appointment } from "@/types/appointment";
import { DAYS, SETTINGS } from "./bookingData";

// Made-up records for the admin tests.

export const MONDAY = "2026-12-07";
export const FRIDAY = "2026-12-11"; // closed

export const CONFIG: BookingConfig = { days: DAYS, services: ["Weight Loss"], settings: SETTINGS };

export function anAppointment(changes: Partial<Appointment> = {}): Appointment {
  return {
    id: "a1", leadId: "l1", leadName: "Asha", date: MONDAY, time: "12:00", service: "Weight Loss", status: "upcoming",
    paymentStatus: "paid", answered: false, createdAt: "2026-12-01T10:00:00Z", updatedAt: "2026-12-01T10:00:00Z", ...changes,
  };
}
