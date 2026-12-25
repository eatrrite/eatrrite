"use client";

import { CalendarAppointmentBlock } from "@/components/admin/calendar/CalendarAppointmentBlock";
import { CalendarOpenTimes } from "@/components/admin/calendar/CalendarOpenTimes";
import { appointmentsOnDate } from "@/utils/admin/calendar";
import { placeAppointments } from "@/utils/admin/calendarOverlap";
import { toDateValue } from "@/utils/admin/dates";
import { adminSlotSource } from "@/utils/admin/appointmentSlots";
import { openTimes } from "@/utils/appointment/slots";

// One day on the timeline: its appointments, over the free times that can be clicked to add one.
export function CalendarDayColumn({ date, appointments, config, canAdd, wide = false, onOpen, onAddAt }) {
  const { settings } = config;
  const freeTimes = canAdd ? openTimes(toDateValue(date), adminSlotSource(config, appointments)) : [];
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
