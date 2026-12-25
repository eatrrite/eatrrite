"use client";

import { useState } from "react";
import { parseISO } from "date-fns";
import { useSearchParams } from "next/navigation";
import { AdminPage } from "@/features/admin/components/AdminPage";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { AppointmentFormDialog } from "@/features/admin/components/appointments/AppointmentFormDialog";
import { DeleteAppointmentsDialog } from "@/features/admin/components/appointments/DeleteAppointmentsDialog";
import { CalendarAppointmentSheet } from "@/features/admin/components/calendar/CalendarAppointmentSheet";
import { CalendarDayDetails } from "@/features/admin/components/calendar/CalendarDayDetails";
import { CalendarPanel } from "@/features/admin/components/calendar/CalendarPanel";
import { CalendarToolbar } from "@/features/admin/components/calendar/CalendarToolbar";
import { CalendarViewSwitch } from "@/features/admin/components/calendar/CalendarViewSwitch";
import type { BookingConfig } from "@/features/admin/types/appointments";
import { calendarTitle, moveDate, viewFromAddress } from "@/features/admin/utils/calendar";
import { toDateValue } from "@/features/admin/utils/dates";
import type { Slot } from "@/features/appointment/types/slots";
import type { Appointment } from "@/types/appointment";
import type { Lead } from "@/types/lead";
import { todayIst } from "@/utils/dateTime";

type CalendarPageProps = { appointments: Appointment[]; leads: Lead[]; hiddenSlots: Slot[]; config: BookingConfig };

// The calendar beside the chosen day, with the appointment sheet and dialogs. The month, week or
// day on screen always follows from the one chosen date.
export function CalendarPage({ appointments, leads, hiddenSlots, config }: CalendarPageProps) {
  const [view, setView] = useState(viewFromAddress(useSearchParams().get("view")));
  const [date, setDate] = useState(() => parseISO(todayIst()));
  const [openId, setOpenId] = useState<string | null>(null);
  /** The date and time the "New appointment" form starts with; null while it is closed. */
  const [creating, setCreating] = useState<{ date: string; time?: string } | null>(null);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [deleting, setDeleting] = useState<Appointment | null>(null);

  const opened = appointments.find((item) => item.id === openId) ?? null;
  const canAdd = leads.length > 0;

  function openAppointment(item: Appointment) {
    setDate(parseISO(item.date));
    setOpenId(item.id);
  }

  function addAt(day: Date, time: string) {
    setDate(day);
    setCreating({ date: toDateValue(day), time });
  }

  function closeForm() {
    setCreating(null);
    setEditing(null);
  }

  return (
    <AdminPage>
      <AdminPageHeader eyebrow="Calendar" title="Appointments Calendar" description="View and manage all consultations by date." />

      <div className="grid min-h-0 gap-4 lg:h-[calc(100dvh-13rem)] lg:min-h-[36rem] lg:grid-cols-[minmax(0,1.75fr)_minmax(17.5rem,1fr)]">
        <CalendarPanel className="flex h-[min(38rem,78dvh)] flex-col overflow-hidden lg:h-full lg:min-h-0">
          <CalendarToolbar title={calendarTitle(date, view)} view={view} onViewChange={setView} onMove={(step) => setDate(moveDate(date, view, step))} />
          <CalendarViewSwitch view={view} date={date} appointments={appointments} config={config} canAdd={canAdd} onSelectDate={setDate} onOpen={openAppointment} onAddAt={addAt} />
        </CalendarPanel>
        <CalendarPanel className="flex h-[min(28rem,60dvh)] flex-col overflow-hidden lg:h-full lg:min-h-0">
          <CalendarDayDetails
            date={date}
            appointments={appointments}
            hiddenSlots={hiddenSlots}
            config={config}
            canAdd={canAdd}
            onAdd={() => setCreating({ date: toDateValue(date) })}
            onOpen={openAppointment}
          />
        </CalendarPanel>
      </div>

      <CalendarAppointmentSheet appointment={opened} onClose={() => setOpenId(null)} onEdit={setEditing} onDelete={setDeleting} />
      {creating || editing ? (
        <AppointmentFormDialog appointment={editing} defaults={creating ?? undefined} appointments={appointments} leads={leads} config={config} onClose={closeForm} />
      ) : null}
      {deleting ? <DeleteAppointmentsDialog appointments={[deleting]} onClose={() => setDeleting(null)} /> : null}
    </AdminPage>
  );
}
