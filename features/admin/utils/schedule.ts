import { NEW_WINDOW } from "@/features/admin/constants/schedule";
import { toMinutes, toTime } from "@/utils/dateTime";
import type { DaySchedule, ScheduleTimeSlot } from "@/types/schedule";

// The weekly hours on the Schedule page: changes to one day, and checks. The page saves the week
// only when every open day passes, and the server refuses a week that does not, so a half-edited window is
// never dropped: it stays on screen with its message until it is fixed.

/** The last start the time lists offer (23:30), so a moved end never runs past midnight. */
const LAST_MINUTE = 23 * 60 + 30;


function isValidWindow(slot: ScheduleTimeSlot): boolean {
  return toMinutes(slot.closeTime) > toMinutes(slot.openTime);
}

/** Each window's problem, by slot id: an end not after its start, or an overlap with another. */
export function slotProblems(slots: ScheduleTimeSlot[]): Record<string, string> {
  const problems: Record<string, string> = {};
  for (const slot of slots) {
    if (!isValidWindow(slot)) problems[slot.id] = "The end time must be after the start time.";
  }
  const valid = slots.filter(isValidWindow).sort((a, b) => toMinutes(a.openTime) - toMinutes(b.openTime));
  for (let index = 1; index < valid.length; index += 1) {
    if (toMinutes(valid[index].openTime) < toMinutes(valid[index - 1].closeTime)) {
      problems[valid[index].id] = "This window overlaps the one before it.";
    }
  }
  return problems;
}

/** True when any open day has a window to fix. */
export function weekHasProblems(days: DaySchedule[]): boolean {
  return days.some((day) => day.isOpen && Object.keys(slotProblems(day.slots)).length > 0);
}

/** A change that takes hours away: the whole day, or one of its windows. */
export type ClosingChange = { changed: DaySchedule; closesDay: boolean };

export function closingChange(day: DaySchedule, changed: DaySchedule): ClosingChange | null {
  if (day.isOpen && !changed.isOpen) return { changed, closesDay: true };
  if (changed.slots.length < day.slots.length) return { changed, closesDay: false };
  return null;
}

const newWindow = (): ScheduleTimeSlot => ({ id: crypto.randomUUID(), ...NEW_WINDOW });

/** Opens or closes a day. A day opened for the first time gets one window to start from. */
export function setDayOpen(day: DaySchedule, isOpen: boolean): DaySchedule {
  const slots = isOpen && day.slots.length === 0 ? [newWindow()] : day.slots;
  return { ...day, isOpen, slots };
}

export function addWindow(day: DaySchedule): DaySchedule {
  return { ...day, slots: [...day.slots, newWindow()] };
}

export function removeWindow(day: DaySchedule, slotId: string): DaySchedule {
  return { ...day, slots: day.slots.filter((slot) => slot.id !== slotId) };
}

/**
 * Changes one window's start or end. Moving the start to or past the end carries the end along to
 * an hour after the new start, so the window stays valid while the admin picks the end.
 */
export function changeWindow(day: DaySchedule, slotId: string, changes: Partial<ScheduleTimeSlot>): DaySchedule {
  return { ...day, slots: day.slots.map((slot) => (slot.id === slotId ? moveWindow({ ...slot, ...changes }, changes) : slot)) };
}

function moveWindow(slot: ScheduleTimeSlot, changes: Partial<ScheduleTimeSlot>): ScheduleTimeSlot {
  if (!changes.openTime || isValidWindow(slot)) return slot;
  return { ...slot, closeTime: toTime(Math.min(toMinutes(slot.openTime) + 60, LAST_MINUTE)) };
}

/** "5h 30m across 3 windows", from the valid windows only; null when there are none. */
export function openHours(slots: ScheduleTimeSlot[]): string | null {
  const valid = slots.filter(isValidWindow);
  if (valid.length === 0) return null;
  const total = valid.reduce((sum, slot) => sum + toMinutes(slot.closeTime) - toMinutes(slot.openTime), 0);
  const minutes = total % 60 ? ` ${total % 60}m` : "";
  const windows = valid.length === 1 ? "window" : "windows";
  return `${Math.floor(total / 60)}h${minutes} across ${valid.length} ${windows}`;
}
