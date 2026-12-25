"use client";

import { ConfirmDialog } from "@/features/admin/components/ConfirmDialog";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { deleteAppointmentsAction } from "@/features/admin/services/appointmentActions";
import type { Appointment } from "@/types/appointment";
import { formatDate, formatTime } from "@/utils/dateTime";
import { plural } from "@/utils/plural";

// "the consultation for Asha on Tue, 10 Nov at 11:30 AM", or "3 appointments".
function describe(appointments: Appointment[]): string {
  if (appointments.length > 1) return plural(appointments.length, "appointment");
  const [item] = appointments;
  return `the consultation for ${item.leadName} on ${formatDate(item.date)} at ${formatTime(item.time)}`;
}

// Deletes one appointment or every ticked one.
export function DeleteAppointmentsDialog({ appointments, onClose }: { appointments: Appointment[]; onClose: () => void }) {
  const { saving, save } = useAdminSave();
  const what = plural(appointments.length, "appointment");

  async function confirm() {
    const ids = appointments.map((item) => item.id);
    const deleted = await save(() => deleteAppointmentsAction(ids), { pending: "Deleting…", done: `${what} deleted`, failed: "Not deleted" });
    if (deleted) onClose();
  }

  return (
    <ConfirmDialog
      title={`Delete ${what}?`}
      description={`This permanently removes ${describe(appointments)}, with any questionnaire answers. This cannot be undone.`}
      confirmLabel={`Delete ${what}`}
      pendingLabel="Deleting…"
      pending={saving}
      onConfirm={confirm}
      onClose={onClose}
    />
  );
}
