import { CALENDAR_DAY_END_HOUR, CALENDAR_DAY_START_HOUR, CALENDAR_HOUR_HEIGHT_PX } from "@/constants/admin/calendar";
import { formatTime, toMinutes, toTime } from "@/utils/shared/dateTime";

// The week and day timelines: hour marks, heights and where a time sits.

/** When the call ends. `meetingMinutes` is the call length from the booking settings. */
export function callEnd(startTime, meetingMinutes) {
  return toTime(toMinutes(startTime) + meetingMinutes);
}

/** "11:30 AM - 12:00 PM": the call itself. */
export function formatTimeRange(startTime, meetingMinutes) {
  return `${formatTime(startTime)} - ${formatTime(callEnd(startTime, meetingMinutes))}`;
}

/** The hours on the gutter, first to last. */
export function calendarHourMarks() {
  const count = CALENDAR_DAY_END_HOUR - CALENDAR_DAY_START_HOUR + 1;
  return Array.from({ length: count }, (_, index) => CALENDAR_DAY_START_HOUR + index);
}

export function calendarGridHeightPx() {
  return (CALENDAR_DAY_END_HOUR - CALENDAR_DAY_START_HOUR) * CALENDAR_HOUR_HEIGHT_PX;
}

/** Where `minutes` from this start time sit on the timeline, or null when they are outside its hours. */
export function timelineSpan(startTime, minutes) {
  const dayStart = CALENDAR_DAY_START_HOUR * 60;
  const dayEnd = CALENDAR_DAY_END_HOUR * 60;
  const start = Math.max(toMinutes(startTime), dayStart);
  const end = Math.min(toMinutes(startTime) + minutes, dayEnd);
  if (end <= start) return null;
  const pxPerMinute = CALENDAR_HOUR_HEIGHT_PX / 60;
  return { topPx: (start - dayStart) * pxPerMinute, heightPx: (end - start) * pxPerMinute };
}
