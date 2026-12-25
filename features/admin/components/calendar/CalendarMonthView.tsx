import { CalendarMonthCell } from "@/features/admin/components/calendar/CalendarMonthCell";
import { WEEKDAY_SHORT } from "@/features/admin/constants/calendar";
import { appointmentsOnDate, dayDotClasses, monthDays } from "@/features/admin/utils/calendar";
import type { Appointment } from "@/types/appointment";

type CalendarMonthViewProps = {
  date: Date;
  appointments: Appointment[];
  onSelectDate: (date: Date) => void;
};

export function CalendarMonthView({ date, appointments, onSelectDate }: CalendarMonthViewProps) {
  return (
    <div className="mt-4 flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="grid shrink-0 grid-cols-7 gap-1 border-b border-border pb-2">
        {WEEKDAY_SHORT.map((label) => (
          <p key={label} className="text-center text-xs font-medium text-muted-foreground">{label}</p>
        ))}
      </div>
      <div className="mt-1 grid min-h-0 flex-1 grid-cols-7 grid-rows-6 gap-1">
        {monthDays(date).map((day) => (
          <CalendarMonthCell
            key={day.toISOString()}
            day={day}
            selected={date}
            dots={dayDotClasses(appointmentsOnDate(appointments, day))}
            onSelect={() => onSelectDate(day)}
          />
        ))}
      </div>
    </div>
  );
}
