"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { deleteAppointments } from "@/services/admin/appointmentsService";
import { formatDate, formatTime } from "@/utils/shared/dateTime";
import { plural } from "@/utils/shared/plural";
import { showToast } from "@/utils/shared/showToast";

// "the consultation for Asha on Tue, 10 Nov at 11:30 AM", or "3 appointments".
function describe(appointments) {
  if (appointments.length > 1) return plural(appointments.length, "appointment");
  const [item] = appointments;
  return `the consultation for ${item.leadName} on ${formatDate(item.date)} at ${formatTime(item.time)}`;
}

// Deletes one appointment or every ticked one.
export function DeleteAppointmentsDialog({ appointments, onClose }) {
  const queryClient = useQueryClient();
  const what = plural(appointments.length, "appointment");

  const deletion = useMutation({
    mutationFn: () => deleteAppointments(appointments.map((item) => item.id)),
    onMutate: () => showToast("pending", "Deleting…"),
    onSuccess: async (_data, _values, toastId) => {
      await queryClient.invalidateQueries();
      showToast("success", `${what} deleted`, { id: toastId });
      onClose();
    },
    onError: (error, _values, toastId) => showToast("error", "Not deleted", { id: toastId, description: error.message }),
  });

  return (
    <ConfirmDialog
      title={`Delete ${what}?`}
      description={`This permanently removes ${describe(appointments)}, with any questionnaire answers. This cannot be undone.`}
      confirmLabel={`Delete ${what}`}
      pendingLabel="Deleting…"
      pending={deletion.isPending}
      onConfirm={() => deletion.mutate()}
      onClose={onClose}
    />
  );
}
