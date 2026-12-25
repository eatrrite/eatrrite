"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { completeAppointments } from "@/services/admin/appointmentsService";
import { canBulkComplete } from "@/utils/admin/appointments";
import { todayIst } from "@/utils/shared/dateTime";
import { plural } from "@/utils/shared/plural";
import { showToast } from "@/utils/shared/showToast";

// Marks the ticked appointments completed. Says what will change, what is still in the future and
// what is left alone, before asking.
export function CompleteAppointmentsDialog({ selected, onClose, onDone }) {
  const queryClient = useQueryClient();
  const changing = selected.filter((item) => canBulkComplete(item.status));
  const future = changing.filter((item) => item.date > todayIst()).length;
  const skipped = selected.length - changing.length;
  const what = plural(changing.length, "appointment");

  const notes = ["Their status changes to Completed."];
  if (future > 0) notes.push(`${future} of them ${future === 1 ? "is" : "are"} still in the future.`);
  if (skipped > 0) notes.push(`${plural(skipped, "selected appointment")} already completed or cancelled will stay as they are.`);

  const completion = useMutation({
    mutationFn: () => completeAppointments(changing.map((item) => item.id)),
    onMutate: () => showToast("pending", "Saving…"),
    onSuccess: async (_data, _values, toastId) => {
      // Closed before the list loads again, or it would say "Nothing to update" for a moment.
      onDone();
      onClose();
      await queryClient.invalidateQueries();
      showToast("success", `${what} marked completed`, { id: toastId });
    },
    onError: (error, _values, toastId) => showToast("error", "Not updated", { id: toastId, description: error.message }),
  });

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
      pending={completion.isPending}
      variant="default"
      onConfirm={() => completion.mutate()}
      onClose={onClose}
    />
  );
}
