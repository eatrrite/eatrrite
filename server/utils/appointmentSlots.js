import { isTaken, slotError } from "./slots";

// Why an appointment cannot be saved at its time, or null. A cancelled appointment frees its slot, and the one
// being edited (`original`) never blocks itself. An edit that keeps its date and time may stay outside the
// working hours, so older records can still be changed
export function appointmentTimeError(input, { days, settings }, appointments, original) {
  if (input.status === "cancelled") return null;
  const taken = appointments.filter((item) => item.id !== original?.id && item.status !== "cancelled");
  const source = { days, settings, taken, hidden: [] };
  if (isTaken(input, source)) {
    return `Another appointment already uses this time. Each booking blocks ${settings.blockMinutes} minutes.`;
  }
  const keepsItsTime = original?.date === input.date && original.time === input.time;
  if (keepsItsTime) return null;
  return slotError(input, source, { isAdmin: true }) ? "That time is outside the working hours." : null;
}
