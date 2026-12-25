import { NEW_WINDOW } from "@/features/admin/constants/schedule";
import { toMinutes, toTime } from "@/utils/dateTime";
import { plural } from "@/utils/plural";
import type { DaySchedule, WorkingWindow } from "@/types/schedule";

// The weekly hours on the Schedule page: changes to one day, and checks. The page saves the week
// only when every open day passes, and the server refuses a week that does not, so a half-edited window is
// never dropped: it stays on screen with its message until it is fixed.

/** The last start the time lists offer (23:30), so a moved end never runs past midnight. */
const LAST_MINUTE = 23 * 60 + 30;

function isValidWindow(window: WorkingWindow): boolean {
  return toMinutes(window.closeTime) > toMinutes(window.openTime);
}

/** Each window's problem, by window id: an end not after its start, or an overlap with another. */
export function windowProblems(windows: WorkingWindow[]): Record<string, string> {
  const problems: Record<string, string> = {};
  for (const window of windows) {
    if (!isValidWindow(window)) problems[window.id] = "The end time must be after the start time.";
  }
  const valid = windows.filter(isValidWindow).sort((a, b) => toMinutes(a.openTime) - toMinutes(b.openTime));
  for (let index = 1; index < valid.length; index += 1) {
    if (toMinutes(valid[index].openTime) < toMinutes(valid[index - 1].closeTime)) {
      problems[valid[index].id] = "This window overlaps the one before it.";
    }
  }
  return problems;
}

/** True when any open day has a window to fix. */
export function weekHasProblems(days: DaySchedule[]): boolean {
  return days.some((day) => day.isOpen && Object.keys(windowProblems(day.windows)).length > 0);
}

/** A change that takes hours away: the whole day, or one of its windows. */
export type ClosingChange = { changed: DaySchedule; closesDay: boolean };

export function closingChange(day: DaySchedule, changed: DaySchedule): ClosingChange | null {
  if (day.isOpen && !changed.isOpen) return { changed, closesDay: true };
  if (changed.windows.length < day.windows.length) return { changed, closesDay: false };
  return null;
}

const newWindow = (): WorkingWindow => ({ id: crypto.randomUUID(), ...NEW_WINDOW });

/** Opens or closes a day. A day opened for the first time gets one window to start from. */
export function setDayOpen(day: DaySchedule, isOpen: boolean): DaySchedule {
  const windows = isOpen && day.windows.length === 0 ? [newWindow()] : day.windows;
  return { ...day, isOpen, windows };
}

export function addWindow(day: DaySchedule): DaySchedule {
  return { ...day, windows: [...day.windows, newWindow()] };
}

export function removeWindow(day: DaySchedule, windowId: string): DaySchedule {
  return { ...day, windows: day.windows.filter((window) => window.id !== windowId) };
}

/**
 * Changes one window's start or end. Moving the start to or past the end carries the end along to
 * an hour after the new start, so the window stays valid while the admin picks the end.
 */
export function changeWindow(day: DaySchedule, windowId: string, changes: Partial<WorkingWindow>): DaySchedule {
  return { ...day, windows: day.windows.map((window) => (window.id === windowId ? moveWindow({ ...window, ...changes }, changes) : window)) };
}

function moveWindow(window: WorkingWindow, changes: Partial<WorkingWindow>): WorkingWindow {
  if (!changes.openTime || isValidWindow(window)) return window;
  return { ...window, closeTime: toTime(Math.min(toMinutes(window.openTime) + 60, LAST_MINUTE)) };
}

/** "5h 30m across 3 windows", from the valid windows only; null when there are none. */
export function openHours(windows: WorkingWindow[]): string | null {
  const valid = windows.filter(isValidWindow);
  if (valid.length === 0) return null;
  const total = valid.reduce((sum, window) => sum + toMinutes(window.closeTime) - toMinutes(window.openTime), 0);
  const minutes = total % 60 ? ` ${total % 60}m` : "";
  return `${Math.floor(total / 60)}h${minutes} across ${plural(valid.length, "window")}`;
}
