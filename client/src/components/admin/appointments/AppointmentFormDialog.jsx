"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AppointmentFormFields } from "@/components/admin/appointments/AppointmentFormFields";
import { FormDialog } from "@/components/admin/FormDialog";
import { createAppointment, updateAppointment } from "@/services/admin/appointmentsService";
import { missingBasics, startValues, timeChoices } from "@/utils/admin/appointmentForm";
import { appointmentTimeError } from "@/utils/admin/appointmentSlots";
import { showToast } from "@/utils/shared/showToast";

// Add or edit an appointment. The questionnaire and the Meet link are in the appointment's details.
export function AppointmentFormDialog({ appointment, defaults, appointments, leads, config, onClose, onSaved }) {
  const [values, setValues] = useState(() => startValues(appointment, leads, defaults));
  const queryClient = useQueryClient();

  const missing = missingBasics(values);
  const slotError = missing.length === 0 ? appointmentTimeError(values, config, appointments, appointment) : null;
  const times = timeChoices(values.date, config, appointments, appointment);

  // A new day has its own hours, so a time that no longer fits is cleared.
  function changeDate(date) {
    const fits = timeChoices(date, config, appointments, appointment).includes(values.time);
    setValues({ ...values, date, time: fits ? values.time : "" });
  }

  const saveAppointment = useMutation({
    mutationFn: () => (appointment ? updateAppointment(appointment.id, values) : createAppointment(values)),
    onMutate: () => showToast("pending", "Saving appointment…"),
    onSuccess: async ({ id }, _values, toastId) => {
      await queryClient.invalidateQueries();
      showToast("success", "Appointment saved", { id: toastId });
      onSaved?.(id);
      onClose();
    },
    onError: (error, _values, toastId) => showToast("error", "Appointment not saved", { id: toastId, description: error.message }),
  });

  return (
    <FormDialog
      title={appointment ? "Edit appointment" : "New appointment"}
      submitLabel={appointment ? "Save changes" : "Create appointment"}
      saving={saveAppointment.isPending}
      canSave={missing.length === 0 && !slotError}
      onSubmit={() => saveAppointment.mutate()}
      onClose={onClose}
      className="sm:max-w-2xl"
    >
      <AppointmentFormFields values={values} leads={leads} config={config} times={times} slotError={slotError} onChange={(changes) => setValues({ ...values, ...changes })} onDateChange={changeDate} />
      {missing.length > 0 ? <p aria-live="polite" className="m-0 text-xs text-muted-foreground">Still needed: {missing.join(", ")}</p> : null}
    </FormDialog>
  );
}
