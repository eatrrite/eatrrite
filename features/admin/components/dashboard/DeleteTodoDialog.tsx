"use client";

import { ConfirmDialog } from "@/features/admin/components/ConfirmDialog";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { deleteTodoAction } from "@/features/admin/services/todoActions";
import type { Todo } from "@/features/admin/types/todos";

export function DeleteTodoDialog({ todo, onClose }: { todo: Todo; onClose: () => void }) {
  const { saving, save } = useAdminSave();

  async function confirm() {
    const deleted = await save(() => deleteTodoAction(todo.id), { pending: "Deleting…", done: "To-do deleted", failed: "Not deleted" });
    if (deleted) onClose();
  }

  return (
    <ConfirmDialog
      title="Delete to-do?"
      description={`“${todo.label}” will be removed.`}
      confirmLabel="Delete to-do"
      pendingLabel="Deleting…"
      pending={saving}
      onConfirm={confirm}
      onClose={onClose}
    />
  );
}
