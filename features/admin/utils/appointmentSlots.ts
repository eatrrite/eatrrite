import type { BookingConfig } from "@/features/admin/types/appointments";
import type { SlotSource } from "@/features/appointment/types/slots";
import { isTaken, slotError } from "@/features/appointment/utils/slots";
import type { Appointment, AppointmentInput } from "@/types/appointment";

// The slot rules as the admin uses them.

/**
 * What the slot rules read, from the admin's data. A cancelled appointment frees its slot, and the
 * one being edited (`editingId`) never blocks itself.
 */
export function adminSlotSource({ days, settings }: BookingConfig, appointments: Appointment[], editingId?: string): SlotSource {
  const taken = appointments.filter((item) => item.id !== editingId && item.status !== "cancelled");
  return { days, settings, taken, hidden: [] };
}

/**
 * Why an appointment cannot be saved at its time, or null. An edit that keeps its date and time may
 * stay outside the working hours, so older records can still be changed.
 */
export function appointmentTimeError(
  input: AppointmentInput,
  config: BookingConfig,
  appointments: Appointment[],
  original?: Appointment | null,
): string | null {
  if (input.status === "cancelled") return null;
  const source = adminSlotSource(config, appointments, original?.id);
  if (isTaken(input, source)) return `Another appointment already uses this time. Each booking blocks ${config.settings.blockMinutes} minutes.`;
  const keepsItsTime = original?.date === input.date && original.time === input.time;
  if (keepsItsTime) return null;
  return slotError(input, source, { isAdmin: true }) ? "That time is outside the working hours." : null;
}
