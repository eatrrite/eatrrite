import { CALENDAR_DAY_END_HOUR, CALENDAR_DAY_START_HOUR, CALENDAR_HOUR_HEIGHT_PX } from "@/features/admin/constants/calendar";
import type { TimelineSpan } from "@/features/admin/types/calendar";
import { formatTime, toMinutes, toTime } from "@/utils/dateTime";

// The week and day timelines: hour marks, heights and where a time sits.

/** When the call ends. `meetingMinutes` is the call length from the booking settings. */
export function callEnd(startTime: string, meetingMinutes: number): string {
  return toTime(toMinutes(startTime) + meetingMinutes);
}

/** "11:30 AM - 12:00 PM": the call itself. */
export function formatTimeRange(startTime: string, meetingMinutes: number): string {
  return `${formatTime(startTime)} - ${formatTime(callEnd(startTime, meetingMinutes))}`;
}

/** The hours on the gutter, first to last. */
export function calendarHourMarks(): number[] {
  const count = CALENDAR_DAY_END_HOUR - CALENDAR_DAY_START_HOUR + 1;
  return Array.from({ length: count }, (_, index) => CALENDAR_DAY_START_HOUR + index);
}

export function calendarGridHeightPx(): number {
  return (CALENDAR_DAY_END_HOUR - CALENDAR_DAY_START_HOUR) * CALENDAR_HOUR_HEIGHT_PX;
}

/** Where `minutes` from this start time sit on the timeline, or null when they are outside its hours. */
export function timelineSpan(startTime: string, minutes: number): TimelineSpan | null {
  const dayStart = CALENDAR_DAY_START_HOUR * 60;
  const dayEnd = CALENDAR_DAY_END_HOUR * 60;
  const start = Math.max(toMinutes(startTime), dayStart);
  const end = Math.min(toMinutes(startTime) + minutes, dayEnd);
  if (end <= start) return null;
  const pxPerMinute = CALENDAR_HOUR_HEIGHT_PX / 60;
  return { topPx: (start - dayStart) * pxPerMinute, heightPx: (end - start) * pxPerMinute };
}
