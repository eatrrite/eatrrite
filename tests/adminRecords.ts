import type { BookingConfig } from "@/features/admin/types/appointments";
import type { Appointment } from "@/types/appointment";
import type { DaySchedule } from "@/types/schedule";

// Made-up records for the admin tests.

export const MONDAY = "2026-12-07";
export const FRIDAY = "2026-12-11"; // closed

const DAYS: DaySchedule[] = [
  { day: "monday", isOpen: true, slots: [{ id: "w1", openTime: "11:30", closeTime: "14:00" }] },
  { day: "friday", isOpen: false, slots: [] },
];

export const CONFIG: BookingConfig = {
  days: DAYS,
  services: ["Weight Loss"],
  settings: { meetingMinutes: 30, prepMinutes: 15, blockMinutes: 45, startStepMinutes: 15, holdMinutes: 15, bookingDaysAhead: 30, feeRupees: 800 },
};

export function anAppointment(changes: Partial<Appointment> = {}): Appointment {
  return {
    id: "a1", leadId: "l1", leadName: "Asha", date: MONDAY, time: "12:00", service: "Weight Loss", status: "upcoming",
    paymentStatus: "paid", answered: false, createdAt: "2026-12-01T10:00:00Z", updatedAt: "2026-12-01T10:00:00Z", ...changes,
  };
}
