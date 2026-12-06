import { DEFAULT_BOOKING_SETTINGS } from "@/features/appointment/constants/appointment-settings";
import { EATRRITE_AVAILABLE_TIMES } from "@/features/appointment/constants/eatrrite-available-times";
import type { Block, BookingSettings, IstNow, OccupiedSlot, SlotContext, SlotWindow, WeeklyHours } from "@/features/appointment/types/slots";
import { windowsFor } from "@/features/appointment/utils/hours";
import { nowIst, parseClock, toMinutes, toTime } from "@/features/appointment/utils/time";

// Start times: what the working hours offer on a date, minus taken blocks, hidden slots and the past.

// The span one booking occupies: its start plus the call and prep time.
function blockOf(time: string, blockMinutes: number): Block {
  const start = toMinutes(time);
  return [start, start + blockMinutes];
}

// Touching blocks do not overlap: one may end at the minute the next begins.
function blocksOverlap(a: Block, b: Block): boolean {
  return a[0] < b[1] && b[0] < a[1];
}

// Two start times clash when their blocks overlap.
export function timesOverlap(timeA: string, timeB: string, blockMinutes: number): boolean {
  return blocksOverlap(blockOf(timeA, blockMinutes), blockOf(timeB, blockMinutes));
}

// Sorts blocks and joins any that overlap or touch.
export function mergeBlocks(blocks: Block[]): Block[] {
  const sorted = [...blocks].sort((a, b) => a[0] - b[0]);
  const merged: Block[] = [];
  for (const block of sorted) {
    const last = merged[merged.length - 1];
    if (last && block[0] <= last[1]) last[1] = Math.max(last[1], block[1]);
    else merged.push([block[0], block[1]]);
  }
  return merged;
}

// The blocks already taken on one date. Rows with an unreadable time are ignored.
function occupiedBlocks(date: string, occupied: OccupiedSlot[], blockMinutes: number): Block[] {
  const blocks: Block[] = [];
  for (const row of occupied) {
    if (row.date !== date) continue;
    const time = parseClock(row.time);
    if (time) blocks.push(blockOf(time, blockMinutes));
  }
  return mergeBlocks(blocks);
}

// Start times of one window: every step from opening to the latest start,
// where the whole block fits before closing plus prep and clears the taken blocks.
function startsInWindow(window: SlotWindow, taken: Block[], settings: BookingSettings): number[] {
  const starts: number[] = [];
  for (let start = window.start; start <= window.latestStart; start += settings.startStepMinutes) {
    const block = blockOf(toTime(start), settings.blockMinutes);
    const fits = block[1] <= window.capacityEnd;
    const free = !taken.some((other) => blocksOverlap(block, other));
    if (fits && free) starts.push(start);
  }
  return starts;
}

export function isPastSlot(date: string, time: string, now: IstNow = nowIst()): boolean {
  if (date < now.date) return true;
  return date === now.date && toMinutes(time) <= now.minutes;
}

// A slot hidden by the admin. Times compare after normalizing, so "9:00" matches "09:00".
export function isDisabledSlot(date: string, time: string, disabled: OccupiedSlot[] = []): boolean {
  const wanted = parseClock(time) ?? time;
  return disabled.some((slot) => slot.date === date && (parseClock(slot.time) ?? slot.time) === wanted);
}

// The times that can be picked on a date: offered, free, not hidden and (unless hidePast is false) not past.
export function availableTimes(date: string, context: SlotContext = {}): string[] {
  const {
    weekly = EATRRITE_AVAILABLE_TIMES,
    settings = DEFAULT_BOOKING_SETTINGS,
    occupied = [],
    disabled = [],
    now = nowIst(),
    hidePast = true,
  } = context;
  const taken = occupiedBlocks(date, occupied, settings.blockMinutes);
  const starts = new Set(windowsFor(date, weekly, settings).flatMap((window) => startsInWindow(window, taken, settings)));
  const times = [...starts].sort((a, b) => a - b).map(toTime);
  return times.filter((time) => {
    if (hidePast && isPastSlot(date, time, now)) return false;
    return !isDisabledSlot(date, time, disabled);
  });
}

// Every start time the working hours offer on a date, ignoring bookings.
export function offeredTimes(date: string, weekly: WeeklyHours = EATRRITE_AVAILABLE_TIMES, settings: BookingSettings = DEFAULT_BOOKING_SETTINGS): string[] {
  return availableTimes(date, { weekly, settings, hidePast: false });
}
