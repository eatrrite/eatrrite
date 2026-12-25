import { CalendarDayColumn } from "@/components/admin/calendar/CalendarDayColumn";
import { CalendarTimeline } from "@/components/admin/calendar/CalendarTimeline";

export function CalendarDayView(props) {
  return (
    <div className="mt-4 min-h-0 flex-1 overflow-auto">
      <CalendarTimeline>
        <CalendarDayColumn {...props} wide />
      </CalendarTimeline>
    </div>
  );
}
