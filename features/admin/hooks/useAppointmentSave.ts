"use client";

import { useAdminStore } from "@/features/admin/stores/useAdminStore";
import { appointmentSaveToast } from "@/features/admin/utils/toasts";
import { useShowToast } from "@/hooks/useShowToast";
import type { Appointment, AppointmentInput } from "@/types/appointment";

// Saves an appointment from the form, with a "Saving…" toast that becomes the result.
// Used by the Appointments list and the Calendar.
export function useAppointmentSave() {
  const getLead = useAdminStore((s) => s.getLead);
  const saveAppointment = useAdminStore((s) => s.saveAppointment);
  const showToast = useShowToast();

  // Resolves true when saved, so the form closes only then and keeps the entries otherwise.
  return async function save(input: AppointmentInput, editing: Appointment | null): Promise<boolean> {
    const nextName = getLead(input.leadId)?.name ?? "Lead";
    const previousName = editing ? (getLead(editing.leadId)?.name ?? "Lead") : nextName;
    const id = showToast({ title: "Saving appointment…", type: "pending" });
    const result = await saveAppointment(input, editing?.id);
    if (!result.ok) {
      showToast({ title: "Appointment not saved", description: result.error, type: "error", id });
      return false;
    }
    showToast({ ...appointmentSaveToast(editing, input, previousName, nextName), id });
    return true;
  };
}
