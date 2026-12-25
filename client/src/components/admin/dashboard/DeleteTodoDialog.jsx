"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { deleteTodo } from "@/services/admin/todosService";
import { showToast } from "@/utils/shared/showToast";

export function DeleteTodoDialog({ todo, onClose }) {
  const queryClient = useQueryClient();

  const deletion = useMutation({
    mutationFn: () => deleteTodo(todo.id),
    onMutate: () => showToast("pending", "Deleting…"),
    onSuccess: async (_data, _values, toastId) => {
      await queryClient.invalidateQueries();
      showToast("success", "To-do deleted", { id: toastId });
      onClose();
    },
    onError: (error, _values, toastId) => showToast("error", "Not deleted", { id: toastId, description: error.message }),
  });

  return (
    <ConfirmDialog
      title="Delete to-do?"
      description={`“${todo.label}” will be removed.`}
      confirmLabel="Delete to-do"
      pendingLabel="Deleting…"
      pending={deletion.isPending}
      onConfirm={() => deletion.mutate()}
      onClose={onClose}
    />
  );
}
