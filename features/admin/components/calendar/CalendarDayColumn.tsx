"use client";

import { CalendarAppointmentBlock } from "@/features/admin/components/calendar/CalendarAppointmentBlock";
import { CalendarOpenTimes } from "@/features/admin/components/calendar/CalendarOpenTimes";
import type { BookingConfig } from "@/features/admin/types/appointments";
import { appointmentsOnDate } from "@/features/admin/utils/calendar";
import { placeAppointments } from "@/features/admin/utils/calendarOverlap";
import { toDateValue } from "@/features/admin/utils/dates";
import { adminSlotSource } from "@/features/admin/utils/appointmentSlots";
import { openTimes } from "@/features/appointment/utils/slots";
import type { Appointment } from "@/types/appointment";

type CalendarDayColumnProps = {
  date: Date;
  appointments: Appointment[];
  config: BookingConfig;
  canAdd: boolean;
  /** Day view: one wide column with more detail in each block. */
  wide?: boolean;
  onOpen: (appointment: Appointment) => void;
  onAddAt: (date: Date, time: string) => void;
};

// One day on the timeline: its appointments, over the free times that can be clicked to add one.
export function CalendarDayColumn({ date, appointments, config, canAdd, wide = false, onOpen, onAddAt }: CalendarDayColumnProps) {
  const { settings } = config;
  const freeTimes = canAdd ? openTimes(toDateValue(date), adminSlotSource(config, appointments), { isAdmin: true }) : [];
  const placed = placeAppointments(appointmentsOnDate(appointments, date), settings.blockMinutes);

  return (
    <>
      <CalendarOpenTimes times={freeTimes} stepMinutes={settings.startStepMinutes} onAdd={(time) => onAddAt(date, time)} />
      {placed.map(({ appointment, place }) => (
        <CalendarAppointmentBlock
          key={appointment.id}
          appointment={appointment}
          place={place}
          meetingMinutes={settings.meetingMinutes}
          wide={wide}
          onOpen={() => onOpen(appointment)}
        />
      ))}
    </>
  );
}
