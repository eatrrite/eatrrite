"use client";

import { useState } from "react";
import { AppointmentFormFields } from "@/features/admin/components/appointments/AppointmentFormFields";
import { FormDialog } from "@/features/admin/components/FormDialog";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { saveAppointmentAction } from "@/features/admin/services/appointmentActions";
import type { BookingConfig } from "@/features/admin/types/appointments";
import { missingBasics, startValues, timeChoices } from "@/features/admin/utils/appointmentForm";
import { appointmentTimeError } from "@/features/admin/utils/appointmentSlots";
import type { Appointment, AppointmentInput } from "@/types/appointment";
import type { Lead } from "@/types/lead";

type AppointmentFormDialogProps = {
  /** The appointment being edited; null when adding one. */
  appointment: Appointment | null;
  /** The date and time picked on the calendar, when adding. */
  defaults?: Partial<AppointmentInput>;
  /** All of them, to know which times are taken. */
  appointments: Appointment[];
  leads: Lead[];
  config: BookingConfig;
  onClose: () => void;
  onSaved?: (id: string) => void;
};

// Add or edit an appointment. The questionnaire and the Meet link are in the appointment's details.
export function AppointmentFormDialog({ appointment, defaults, appointments, leads, config, onClose, onSaved }: AppointmentFormDialogProps) {
  const [values, setValues] = useState(() => startValues(appointment, leads, defaults));
  const { saving, save } = useAdminSave();

  const missing = missingBasics(values);
  const slotError = missing.length === 0 ? appointmentTimeError(values, config, appointments, appointment) : null;
  const times = timeChoices(values.date, config, appointments, appointment);

  // A new day has its own hours, so a time that no longer fits is cleared.
  function changeDate(date: string) {
    const fits = timeChoices(date, config, appointments, appointment).includes(values.time);
    setValues({ ...values, date, time: fits ? values.time : "" });
  }

  async function submit() {
    const saved = await save(() => saveAppointmentAction(values, appointment?.id), { pending: "Saving appointment…", done: "Appointment saved", failed: "Appointment not saved" });
    if (!saved) return;
    onSaved?.(saved.id);
    onClose();
  }

  return (
    <FormDialog
      title={appointment ? "Edit appointment" : "New appointment"}
      submitLabel={appointment ? "Save changes" : "Create appointment"}
      saving={saving}
      canSave={missing.length === 0 && !slotError}
      onSubmit={submit}
      onClose={onClose}
      className="sm:max-w-2xl"
    >
      <AppointmentFormFields values={values} leads={leads} config={config} times={times} slotError={slotError} onChange={(changes) => setValues({ ...values, ...changes })} onDateChange={changeDate} />
      {missing.length > 0 ? <p aria-live="polite" className="m-0 text-xs text-muted-foreground">Still needed: {missing.join(", ")}</p> : null}
    </FormDialog>
  );
}
