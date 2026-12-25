import type { Slot, SlotError, SlotOptions, SlotSource } from "@/features/appointment/types/slots";
import { weekdayName } from "@/features/appointment/utils/hours";
import { addDays, isValidDate, nowIst, toMinutes, toTime } from "@/utils/dateTime";

// The booking rules (docs/appointment-rules.md), for the website and the admin. slotError() holds
// every rule; openTimes() lists the start times it accepts.

export const SLOT_TAKEN = "That slot was just booked. Please pick another time.";

// Every start time the working hours offer on a date, whether or not it is free.
function startTimes(date: string, { days, settings }: SlotSource): string[] {
  const windows = days.find((item) => item.day === weekdayName(date))?.windows ?? [];
  const times: string[] = [];
  for (const window of windows) {
    const lastStart = toMinutes(window.closeTime) - settings.meetingMinutes;
    for (let start = toMinutes(window.openTime); start <= lastStart; start += settings.startStepMinutes) times.push(toTime(start));
  }
  return times;
}

// True when a booking is too close to this one. Bookings may touch but not overlap.
export function isTaken({ date, time }: Slot, { taken, settings }: SlotSource): boolean {
  return taken.some((other) => other.date === date && Math.abs(toMinutes(other.time) - toMinutes(time)) < settings.blockMinutes);
}

function isHidden({ date, time }: Slot, { hidden }: SlotSource): boolean {
  return hidden.some((other) => other.date === date && other.time === time);
}

// The rules only customers must follow: hidden slots, the booking window and past times.
function customerError(slot: Slot, source: SlotSource, now: { date: string; minutes: number }): SlotError | null {
  const { date, time } = slot;
  const { bookingDaysAhead } = source.settings;
  if (isHidden(slot, source)) return { code: "not-offered", message: "That time slot is not offered." };
  if (date < now.date || date > addDays(now.date, bookingDaysAhead)) {
    return { code: "out-of-window", message: `Please choose a date within the next ${bookingDaysAhead} days.` };
  }
  if (date === now.date && toMinutes(time) <= now.minutes) {
    return { code: "past", message: "That time has already passed. Pick another slot." };
  }
  return null;
}

// Why a slot cannot be booked, or null when it can.
export function slotError(slot: Slot, source: SlotSource, { isAdmin = false, now = nowIst() }: SlotOptions = {}): SlotError | null {
  if (!isValidDate(slot.date)) return { code: "invalid-date", message: "Choose a valid appointment date." };
  if (!startTimes(slot.date, source).includes(slot.time)) return { code: "not-offered", message: "That time slot is not offered." };
  if (!isAdmin) {
    const problem = customerError(slot, source, now);
    if (problem) return problem;
  }
  if (isTaken(slot, source)) return { code: "taken", message: SLOT_TAKEN };
  return null;
}

// The start times that can be booked on a date.
export function openTimes(date: string, source: SlotSource, options: SlotOptions = {}): string[] {
  if (!isValidDate(date)) return [];
  return startTimes(date, source).filter((time) => slotError({ date, time }, source, options) === null);
}

// Open times for every day a customer can book, keyed by date. Days with none are left out.
export function openDays(source: SlotSource, now = nowIst()): Record<string, string[]> {
  const openByDate: Record<string, string[]> = {};
  for (let ahead = 0; ahead <= source.settings.bookingDaysAhead; ahead += 1) {
    const date = addDays(now.date, ahead);
    const times = openTimes(date, source, { now });
    if (times.length > 0) openByDate[date] = times;
  }
  return openByDate;
}
