"use client";

import { useAdminStore } from "@/features/admin/stores/useAdminStore";
import { showToast } from "@/utils/showToast";
import type { Appointment, AppointmentInput } from "@/types/appointment";

// Saves an appointment from the form, with a "Saving…" toast that becomes the result.
// Used by the Appointments list and the Calendar.
export function useAppointmentSave() {
  const saveAppointment = useAdminStore((s) => s.saveAppointment);

  // Resolves true when saved, so the form closes only then and keeps the entries otherwise.
  return async function save(input: AppointmentInput, editing: Appointment | null): Promise<boolean> {
    const id = showToast("pending", "Saving appointment…");
    const result = await saveAppointment(input, editing?.id);
    if (!result.ok) {
      showToast("error", "Appointment not saved", { id, description: result.error });
      return false;
    }
    showToast("success", "Appointment saved", { id });
    return true;
  };
}
