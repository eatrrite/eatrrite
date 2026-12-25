"use client";

import { ConfirmDialog } from "@/features/admin/components/ConfirmDialog";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { completeAppointmentsAction } from "@/features/admin/services/appointmentActions";
import { canBulkComplete } from "@/features/admin/utils/appointments";
import type { Appointment } from "@/types/appointment";
import { todayIst } from "@/utils/dateTime";
import { plural } from "@/utils/plural";

type CompleteAppointmentsDialogProps = {
  selected: Appointment[];
  onClose: () => void;
  onDone: () => void;
};

// Marks the ticked appointments completed. Says what will change, what is still in the future and
// what is left alone, before asking.
export function CompleteAppointmentsDialog({ selected, onClose, onDone }: CompleteAppointmentsDialogProps) {
  const { saving, save } = useAdminSave();
  const changing = selected.filter((item) => canBulkComplete(item.status));
  const future = changing.filter((item) => item.date > todayIst()).length;
  const skipped = selected.length - changing.length;
  const what = plural(changing.length, "appointment");

  const notes = ["Their status changes to Completed."];
  if (future > 0) notes.push(`${future} of them ${future === 1 ? "is" : "are"} still in the future.`);
  if (skipped > 0) notes.push(`${plural(skipped, "selected appointment")} already completed or cancelled will stay as they are.`);

  async function confirm() {
    const ids = changing.map((item) => item.id);
    const completed = await save(() => completeAppointmentsAction(ids), { done: `${what} marked completed`, failed: "Not updated" });
    if (!completed) return;
    onDone();
    onClose();
  }

  if (changing.length === 0) {
    return (
      <ConfirmDialog title="Nothing to update" description="The selected appointments are already completed or cancelled." confirmLabel="OK" pendingLabel="OK" pending={false} variant="default" onConfirm={onClose} onClose={onClose} />
    );
  }

  return (
    <ConfirmDialog
      title={`Mark ${what} as completed?`}
      description={notes.join(" ")}
      confirmLabel={`Mark ${what} completed`}
      pendingLabel="Saving…"
      pending={saving}
      variant="default"
      onConfirm={confirm}
      onClose={onClose}
    />
  );
}
