import type { Appointment, AppointmentInput } from "@/types/appointment";
import type { DaySchedule } from "@/types/schedule";
import type { BookingSettings, OccupiedSlot } from "@/features/appointment/types/slots";
import { scheduleToWeekly } from "@/features/appointment/utils/hours";
import { availableTimes, offeredTimes, timesOverlap } from "@/features/appointment/utils/slots";

// The admin's booking rules: which times an appointment may use, and whether two clash.

type SlotRow = Pick<Appointment, "id" | "date" | "time" | "status">;

// A cancelled appointment frees its slot. Every other status keeps it taken.
export function occupiedFrom(appointments: SlotRow[], ignoreId?: string): OccupiedSlot[] {
  return appointments
    .filter((item) => item.id !== ignoreId && item.status !== "cancelled")
    .map((item) => ({ date: item.date, time: item.time }));
}

// Times the admin can pick on a date: offered by the schedule and free of other
// appointments. The admin may also record past appointments, so past times stay.
export function adminSlotTimes(
  date: string,
  days: DaySchedule[],
  appointments: Appointment[],
  settings: BookingSettings,
  ignoreId?: string,
): string[] {
  if (!date) return [];
  return availableTimes(date, {
    weekly: scheduleToWeekly(days),
    settings,
    occupied: occupiedFrom(appointments, ignoreId),
    hidePast: false,
  });
}

// True when another appointment on the same date blocks this time.
export function hasSlotConflict(date: string, time: string, appointments: SlotRow[], blockMinutes: number, ignoreId?: string): boolean {
  return occupiedFrom(appointments, ignoreId).some((item) => item.date === date && timesOverlap(item.time, time, blockMinutes));
}

// Why an appointment cannot be saved at this time, or null. An edit that keeps
// its date and time is always fine, so older records can still be changed.
export function adminSlotError(
  input: AppointmentInput,
  days: DaySchedule[],
  appointments: Appointment[],
  settings: BookingSettings,
  original?: Pick<Appointment, "id" | "date" | "time"> | null,
): string | null {
  if (input.status === "cancelled") return null;
  const ignoreId = original?.id;
  const keepsItsTime = original?.date === input.date && original?.time === input.time;
  if (keepsItsTime) {
    if (hasSlotConflict(input.date, input.time, appointments, settings.blockMinutes, ignoreId)) {
      return "Another appointment already uses this time.";
    }
    return null;
  }
  if (!offeredTimes(input.date, scheduleToWeekly(days), settings).includes(input.time)) {
    return "That time is outside the working hours.";
  }
  if (hasSlotConflict(input.date, input.time, appointments, settings.blockMinutes, ignoreId)) {
    return `Another appointment already uses this time. Each booking blocks ${settings.blockMinutes} minutes.`;
  }
  return null;
}
