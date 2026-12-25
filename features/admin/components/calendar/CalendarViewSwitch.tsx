import { CalendarDayView } from "@/features/admin/components/calendar/CalendarDayView";
import { CalendarMonthView } from "@/features/admin/components/calendar/CalendarMonthView";
import { CalendarWeekView } from "@/features/admin/components/calendar/CalendarWeekView";
import type { BookingConfig } from "@/features/admin/types/appointments";
import type { CalendarView } from "@/features/admin/types/calendar";
import type { Appointment } from "@/types/appointment";

type CalendarViewSwitchProps = {
  view: CalendarView;
  date: Date;
  appointments: Appointment[];
  config: BookingConfig;
  /** False while there are no leads: an appointment needs one. */
  canAdd: boolean;
  onSelectDate: (date: Date) => void;
  onOpen: (appointment: Appointment) => void;
  onAddAt: (date: Date, time: string) => void;
};

// The month, week or day grid, as chosen in the toolbar.
export function CalendarViewSwitch({ view, onSelectDate, ...grid }: CalendarViewSwitchProps) {
  if (view === "week") return <CalendarWeekView onSelectDate={onSelectDate} {...grid} />;
  if (view === "day") return <CalendarDayView {...grid} />;
  return <CalendarMonthView date={grid.date} appointments={grid.appointments} onSelectDate={onSelectDate} />;
}
