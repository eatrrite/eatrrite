import { CalendarDayView } from "@/components/admin/calendar/CalendarDayView";
import { CalendarMonthView } from "@/components/admin/calendar/CalendarMonthView";
import { CalendarWeekView } from "@/components/admin/calendar/CalendarWeekView";

// The month, week or day grid, as chosen in the toolbar.
export function CalendarViewSwitch({ view, onSelectDate, ...grid }) {
  if (view === "week") return <CalendarWeekView onSelectDate={onSelectDate} {...grid} />;
  if (view === "day") return <CalendarDayView {...grid} />;
  return <CalendarMonthView date={grid.date} appointments={grid.appointments} onSelectDate={onSelectDate} />;
}
