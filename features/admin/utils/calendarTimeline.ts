import {
  CALENDAR_DAY_END_HOUR,
  CALENDAR_DAY_START_HOUR,
  CALENDAR_HOUR_HEIGHT_PX,
  CALENDAR_TIMELINE_EDGE_PAD_PX,
} from "@/features/admin/constants/calendar";
import type { BlockLayout } from "@/features/admin/types/calendar";
import { formatTimeLabel } from "@/features/admin/utils/dates";

// The week and day timelines: hour marks, heights and where each appointment sits.

/** "14:30" to minutes since midnight, or null when it is not a time. */
export function parseTimeToMinutes(time: string): number | null {
  const [hourText, minuteText] = time.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return null;
  return hour * 60 + minute;
}

/** Minutes since midnight to "HH:mm", wrapping past midnight; below zero becomes "00:00". */
export function minutesToTimeValue(totalMinutes: number): string {
  const minutes = Math.max(0, totalMinutes);
  const hour = Math.floor(minutes / 60) % 24;
  return `${String(hour).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** When the call ends. `meetingMinutes` is the call length from the booking settings. */
export function appointmentEndTime(startTime: string, meetingMinutes: number): string {
  const start = parseTimeToMinutes(startTime);
  if (start === null) return startTime;
  return minutesToTimeValue(start + meetingMinutes);
}

/** "11:30 AM - 12:00 PM": the call itself. */
export function formatTimeRange(startTime: string, meetingMinutes: number): string {
  return `${formatTimeLabel(startTime)} - ${formatTimeLabel(appointmentEndTime(startTime, meetingMinutes))}`;
}

/** The hours on the gutter, first to last. */
export function calendarHourMarks(): number[] {
  const count = CALENDAR_DAY_END_HOUR - CALENDAR_DAY_START_HOUR + 1;
  return Array.from({ length: count }, (_, index) => CALENDAR_DAY_START_HOUR + index);
}

export function calendarGridHeightPx(): number {
  return (CALENDAR_DAY_END_HOUR - CALENDAR_DAY_START_HOUR) * CALENDAR_HOUR_HEIGHT_PX;
}

/** Timeline scroll content height, with room for the hour labels at both edges. */
export function calendarTimelineOuterHeightPx(): number {
  return calendarGridHeightPx() + CALENDAR_TIMELINE_EDGE_PAD_PX * 2;
}

/**
 * Where an appointment sits on the timeline, or null when it is outside it. The block is the time
 * the appointment reserves (the call plus the prep buffer), the same span the booking rules block.
 * The time shown on the block is still the call itself (`formatTimeRange`).
 */
export function appointmentBlockLayout(startTime: string, blockMinutes: number): BlockLayout | null {
  const start = parseTimeToMinutes(startTime);
  if (start === null) return null;
  const dayStart = CALENDAR_DAY_START_HOUR * 60;
  const dayEnd = CALENDAR_DAY_END_HOUR * 60;
  const end = Math.min(start + blockMinutes, dayEnd);
  if (end <= dayStart || start >= dayEnd) return null;
  const top = Math.max(start, dayStart);
  const topPx = ((top - dayStart) / 60) * CALENDAR_HOUR_HEIGHT_PX;
  const heightPx = Math.max(((end - top) / 60) * CALENDAR_HOUR_HEIGHT_PX, CALENDAR_HOUR_HEIGHT_PX * 0.5);
  return { topPx, heightPx };
}
