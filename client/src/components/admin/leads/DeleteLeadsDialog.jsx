"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { deleteLeads } from "@/services/admin/leadsService";
import { plural } from "@/utils/shared/plural";
import { showToast } from "@/utils/shared/showToast";

// Deletes one lead or every ticked one. Their appointments go with them, so it says how many.
export function DeleteLeadsDialog({ leads, onClose }) {
  const queryClient = useQueryClient();
  const what = plural(leads.length, "lead");
  const name = leads.length === 1 ? leads[0].name : what;
  const linked = leads.reduce((sum, lead) => sum + lead.appointmentCount, 0);
  const removes = linked > 0 ? `${what} and ${plural(linked, "linked appointment")}` : what;

  const deletion = useMutation({
    mutationFn: () => deleteLeads(leads.map((lead) => lead.id)),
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
      title={`Delete ${name}?`}
      description={`This permanently removes ${removes}. This cannot be undone.`}
      confirmLabel={`Delete ${what}`}
      pendingLabel="Deleting…"
      pending={deletion.isPending}
      onConfirm={() => deletion.mutate()}
      onClose={onClose}
    />
  );
}
