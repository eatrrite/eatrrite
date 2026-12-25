"use client";

import { useState } from "react";
import { FormDialog } from "@/features/admin/components/FormDialog";
import { TextField } from "@/components/shared/form/TextField";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { addTodoAction, updateTodoAction } from "@/features/admin/services/todoActions";
import type { Todo } from "@/features/admin/types/todos";

type TodoFormDialogProps = {
  /** The to-do being edited; null when adding one. */
  todo: Todo | null;
  onClose: () => void;
};

export function TodoFormDialog({ todo, onClose }: TodoFormDialogProps) {
  const [label, setLabel] = useState(todo?.label ?? "");
  const { saving, save } = useAdminSave();

  async function submit() {
    const saved = await save(() => (todo ? updateTodoAction(todo.id, label) : addTodoAction(label)), {
      done: todo ? "To-do updated" : "To-do added",
      failed: "To-do not saved",
    });
    if (saved) onClose();
  }

  return (
    <FormDialog
      title={todo ? "Edit to-do" : "Add to-do"}
      submitLabel={todo ? "Save changes" : "Add to-do"}
      saving={saving}
      canSave={label.trim() !== ""}
      onSubmit={submit}
      onClose={onClose}
      className="sm:max-w-md"
    >
      <TextField id="todo-label" label="Task" placeholder="What needs to get done?" autoFocus maxLength={200} value={label} onChange={(event) => setLabel(event.target.value)} />
    </FormDialog>
  );
}
