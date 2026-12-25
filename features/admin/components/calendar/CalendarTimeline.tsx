import type { ReactNode } from "react";
import { CalendarHourLines } from "@/features/admin/components/calendar/CalendarHourLines";
import { CalendarTimeGutter } from "@/features/admin/components/calendar/CalendarTimeGutter";
import { CALENDAR_TIMELINE_EDGE_PAD_PX } from "@/features/admin/constants/calendar";
import { calendarGridHeightPx } from "@/features/admin/utils/calendarTimeline";
import { cn } from "cn";

// The hours down the left with a line for each. The children are the day columns.
export function CalendarTimeline({ className, children }: { className?: string; children: ReactNode }) {
  const gridHeight = calendarGridHeightPx();

  return (
    <div className="flex" style={{ height: gridHeight + CALENDAR_TIMELINE_EDGE_PAD_PX * 2 }}>
      <CalendarTimeGutter />
      <div className={cn("relative min-w-0 flex-1", className)} style={{ marginTop: CALENDAR_TIMELINE_EDGE_PAD_PX, height: gridHeight }}>
        <CalendarHourLines />
        {children}
      </div>
    </div>
  );
}
