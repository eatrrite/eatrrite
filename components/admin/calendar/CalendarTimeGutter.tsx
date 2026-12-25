"use client";

import { CALENDAR_HOUR_HEIGHT_PX, CALENDAR_TIMELINE_EDGE_PAD_PX } from "@/features/admin/constants/calendar";
import { calendarHourMarks } from "@/features/admin/utils/calendarTimeline";
import { twoDigits } from "@/utils/twoDigits";
import { formatTime } from "@/utils/dateTime";


export function CalendarTimeGutter() {
  const hours = calendarHourMarks();

  return (
    <div className="relative w-14 shrink-0 sm:w-16">
      {hours.map((hour, index) => (
        <p
          key={hour}
          className="absolute right-2 -translate-y-1/2 text-[10px] text-muted-foreground sm:text-xs"
          style={{
            top: CALENDAR_TIMELINE_EDGE_PAD_PX + index * CALENDAR_HOUR_HEIGHT_PX,
          }}
        >
          {formatTime(`${twoDigits(hour)}:00`)}
        </p>
      ))}
    </div>
  );
}
