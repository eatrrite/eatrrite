"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormDialog } from "@/components/admin/FormDialog";
import { TextField } from "@/components/shared/form/TextField";
import { createTodo, updateTodo } from "@/services/admin/todosService";
import { showToast } from "@/utils/shared/showToast";

export function TodoFormDialog({ todo, onClose }) {
  const [label, setLabel] = useState(todo?.label ?? "");
  const queryClient = useQueryClient();

  const saveTodo = useMutation({
    mutationFn: () => (todo ? updateTodo(todo.id, label) : createTodo(label)),
    onMutate: () => showToast("pending", "Saving…"),
    onSuccess: async (_data, _values, toastId) => {
      await queryClient.invalidateQueries();
      showToast("success", todo ? "To-do updated" : "To-do added", { id: toastId });
      onClose();
    },
    onError: (error, _values, toastId) => showToast("error", "To-do not saved", { id: toastId, description: error.message }),
  });

  return (
    <FormDialog
      title={todo ? "Edit to-do" : "Add to-do"}
      submitLabel={todo ? "Save changes" : "Add to-do"}
      saving={saveTodo.isPending}
      canSave={label.trim() !== ""}
      onSubmit={() => saveTodo.mutate()}
      onClose={onClose}
      className="sm:max-w-md"
    >
      <TextField id="todo-label" label="Task" placeholder="What needs to get done?" autoFocus maxLength={200} value={label} onChange={(event) => setLabel(event.target.value)} />
    </FormDialog>
  );
}
