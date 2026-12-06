import type { StatusTone } from "@/features/admin/constants/styles";
import type { CalendarView } from "@/features/admin/types/calendar";
import type { AppointmentStatus } from "@/types/appointment";

// Sizes, hours and colours of the Calendar screen.

export const CALENDAR_VIEWS: { value: CalendarView; label: string }[] = [
  { value: "month", label: "Month" },
  { value: "week", label: "Week" },
  { value: "day", label: "Day" },
];

/** Day grid starts/ends (24h), covering the consultation hours. */
export const CALENDAR_DAY_START_HOUR = 11;
export const CALENDAR_DAY_END_HOUR = 22;

/** Pixel height of one hour row in week/day timelines. */
export const CALENDAR_HOUR_HEIGHT_PX = 64;

/** Top/bottom padding so hour labels (centred on hour lines) are not clipped by the scroll container. */
export const CALENDAR_TIMELINE_EDGE_PAD_PX = 12;

/** Month grid column heads, Sunday first. */
export const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Soft block + left accent strip for week/day appointment chips. */
export const APPOINTMENT_BLOCK_CLASS: Record<AppointmentStatus, string> = {
  completed: "border-l-accent-green bg-accent-green/10 text-ink",
  upcoming: "border-l-accent bg-accent/15 text-ink",
  "not-attended": "border-l-slot-muted bg-pill text-muted-foreground",
  cancelled: "border-l-alert-text bg-alert-bg text-alert-text",
};

/** Solid indicator dots for month cells (aligned with status badge tones), in display order. */
export const STATUS_DOT_CLASS: Record<StatusTone, string> = {
  success: "bg-accent-green",
  active: "bg-primary",
  pending: "bg-accent",
  muted: "bg-slot-muted",
  danger: "bg-alert-text",
};

export const APPOINTMENT_STATUS_DOT_TONE: Record<AppointmentStatus, StatusTone> = {
  upcoming: "pending",
  completed: "success",
  "not-attended": "muted",
  cancelled: "muted",
};
