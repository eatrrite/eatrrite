"use client";

import { format } from "date-fns";
import { Plus } from "lucide-react";
import { CalendarDayAppointmentCard } from "@/features/admin/components/calendar/CalendarDayAppointmentCard";
import { CalendarDayHiddenSlots } from "@/features/admin/components/calendar/CalendarDayHiddenSlots";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import type { BookingConfig } from "@/features/admin/types/appointments";
import { appointmentsOnDate } from "@/features/admin/utils/calendar";
import { toDateValue } from "@/features/admin/utils/dates";
import type { Slot } from "@/features/appointment/types/slots";
import { adminSlotSource } from "@/features/admin/utils/appointmentSlots";
import { openTimes } from "@/features/appointment/utils/slots";
import type { Appointment } from "@/types/appointment";
import { plural } from "@/utils/plural";

type CalendarDayDetailsProps = {
  date: Date;
  appointments: Appointment[];
  hiddenSlots: Slot[];
  config: BookingConfig;
  canAdd: boolean;
  onAdd: () => void;
  onOpen: (appointment: Appointment) => void;
};

// The chosen day: its website slots and its appointments in time order.
export function CalendarDayDetails({ date, appointments, hiddenSlots, config, canAdd, onAdd, onOpen }: CalendarDayDetailsProps) {
  const dateKey = toDateValue(date);
  const dayItems = appointmentsOnDate(appointments, date).sort((a, b) => a.time.localeCompare(b.time));
  const hiddenTimes = hiddenSlots.filter((slot) => slot.date === dateKey).map((slot) => slot.time);
  const freeTimes = openTimes(dateKey, adminSlotSource(config, appointments), { isAdmin: true });

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Teal band with the chosen day, like the website's banners. */}
      <div className="relative -mx-4 -mt-4 flex shrink-0 items-center justify-between gap-3 overflow-hidden bg-linear-to-br from-primary to-primary-dark px-4 py-4 text-white sm:-mx-5 sm:-mt-5 sm:px-5">
        <div aria-hidden className="absolute -top-10 -right-6 size-32 rounded-full bg-accent/20 blur-2xl" />
        <div className="relative min-w-0">
          <p className="m-0 type-eyebrow text-lg text-accent">{format(date, "EEEE")}</p>
          <p className="truncate font-heading text-lg font-bold text-white">{format(date, "d MMMM yyyy")}</p>
          <p className="mt-0.5 text-sm text-white/75">{dayItems.length === 0 ? "No appointments" : plural(dayItems.length, "appointment")}</p>
        </div>
        <Button type="button" variant="accent" size="sm" className="relative shrink-0 gap-1.5" disabled={!canAdd} onClick={onAdd}>
          <Plus className="size-3.5" />
          <span className="sm:hidden">Add</span>
          <span className="hidden sm:inline">Add Appointment</span>
        </Button>
      </div>

      <CalendarDayHiddenSlots date={dateKey} times={freeTimes} hiddenTimes={hiddenTimes} />

      <div className="mt-4 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto">
        {dayItems.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-border bg-beige/40 px-4">
            <EmptyState size="sm" image="appointments" title="Nothing booked this day" description="Add an appointment to get started." />
          </div>
        ) : (
          dayItems.map((item) => (
            <CalendarDayAppointmentCard key={item.id} appointment={item} meetingMinutes={config.settings.meetingMinutes} onOpen={() => onOpen(item)} />
          ))
        )}
      </div>
    </div>
  );
}
