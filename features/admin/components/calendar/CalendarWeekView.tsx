"use client";

import { isSameDay } from "date-fns";
import { CalendarDayColumn } from "@/features/admin/components/calendar/CalendarDayColumn";
import { CalendarTimeline } from "@/features/admin/components/calendar/CalendarTimeline";
import { CalendarWeekDayButton } from "@/features/admin/components/calendar/CalendarWeekDayButton";
import type { BookingConfig } from "@/features/admin/types/appointments";
import { weekDays } from "@/features/admin/utils/calendar";
import type { Appointment } from "@/types/appointment";
import { cn } from "cn";

type CalendarWeekViewProps = {
  date: Date;
  appointments: Appointment[];
  config: BookingConfig;
  canAdd: boolean;
  onSelectDate: (date: Date) => void;
  onOpen: (appointment: Appointment) => void;
  onAddAt: (date: Date, time: string) => void;
};

export function CalendarWeekView({ date, onSelectDate, ...column }: CalendarWeekViewProps) {
  const days = weekDays(date);

  return (
    // Day names and the timeline scroll sideways together, so columns stay lined up on phones.
    <div className="mt-4 min-h-0 flex-1 overflow-auto">
      <div className="min-w-[32rem] sm:min-w-[36rem]">
        <div className="sticky top-0 z-10 grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] bg-card sm:grid-cols-[4rem_repeat(7,minmax(0,1fr))]">
          <div />
          {days.map((day) => (
            <CalendarWeekDayButton key={day.toISOString()} day={day} isSelected={isSameDay(day, date)} onSelect={() => onSelectDate(day)} />
          ))}
        </div>
        <CalendarTimeline className="grid grid-cols-7">
          {days.map((day) => (
            <div
              key={day.toISOString()}
              role="presentation"
              onClick={() => onSelectDate(day)}
              className={cn("relative min-h-0 cursor-pointer border-l border-border/60 first:border-l-0", isSameDay(day, date) && "bg-primary/[0.04]")}
            >
              <CalendarDayColumn date={day} {...column} />
            </div>
          ))}
        </CalendarTimeline>
      </div>
    </div>
  );
}
