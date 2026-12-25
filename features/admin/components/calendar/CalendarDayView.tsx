import { CalendarDayColumn } from "@/features/admin/components/calendar/CalendarDayColumn";
import { CalendarTimeline } from "@/features/admin/components/calendar/CalendarTimeline";
import type { BookingConfig } from "@/features/admin/types/appointments";
import type { Appointment } from "@/types/appointment";

type CalendarDayViewProps = {
  date: Date;
  appointments: Appointment[];
  config: BookingConfig;
  canAdd: boolean;
  onOpen: (appointment: Appointment) => void;
  onAddAt: (date: Date, time: string) => void;
};

export function CalendarDayView(props: CalendarDayViewProps) {
  return (
    <div className="mt-4 min-h-0 flex-1 overflow-auto">
      <CalendarTimeline>
        <CalendarDayColumn {...props} wide />
      </CalendarTimeline>
    </div>
  );
}
