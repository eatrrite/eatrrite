"use client";

import { timelineSpan } from "@/features/admin/utils/calendarTimeline";
import { formatTime } from "@/utils/dateTime";

type CalendarOpenTimesProps = {
  /** Start times that can still be booked on this day. */
  times: string[];
  stepMinutes: number;
  onAdd: (time: string) => void;
};

// Invisible buttons over the free times, so clicking a gap adds an appointment there. Closed hours
// and taken times have none.
export function CalendarOpenTimes({ times, stepMinutes, onAdd }: CalendarOpenTimesProps) {
  return times.map((time) => {
    const span = timelineSpan(time, stepMinutes);
    if (!span) return null;
    return (
      <button
        key={time}
        type="button"
        title={`Add at ${formatTime(time)}`}
        aria-label={`Add appointment at ${formatTime(time)}`}
        onClick={(event) => {
          event.stopPropagation(); // the week column under it selects the day
          onAdd(time);
        }}
        className="absolute inset-x-0 transition-colors hover:bg-muted"
        style={{ top: span.topPx, height: span.heightPx }}
      />
    );
  });
}
