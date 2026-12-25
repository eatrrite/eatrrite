"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { RowActionsMenu } from "@/components/admin/RowActionsMenu";
import { updateTodoDone } from "@/services/admin/todosService";
import { showToast } from "@/utils/shared/showToast";
import { cn } from "cn";

// One to-do: tap to mark it done or pending; the ⋮ menu edits or deletes it.
export function TodoItem({ todo, onEdit, onDelete }) {
  const queryClient = useQueryClient();

  const toggle = useMutation({
    mutationFn: (done) => updateTodoDone(todo.id, done),
    onMutate: () => showToast("pending", "Saving…"),
    onSuccess: async (_data, done, toastId) => {
      await queryClient.invalidateQueries();
      showToast("success", done ? "Marked as done" : "Marked as pending", { id: toastId });
    },
    onError: (error, _values, toastId) => showToast("error", "To-do not updated", { id: toastId, description: error.message }),
  });

  return (
    <li className="flex items-center gap-2">
      <button
        type="button"
        aria-pressed={todo.done}
        disabled={toggle.isPending}
        onClick={() => toggle.mutate(!todo.done)}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors duration-300 hover:bg-beige"
      >
        <span
          className={cn(
            "inline-flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
            todo.done ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background",
          )}
        >
          {todo.done ? <Check className="size-3 stroke-[3]" /> : null}
        </span>
        <span className={cn("min-w-0 truncate text-sm text-foreground", todo.done && "text-muted-foreground line-through")}>{todo.label}</span>
      </button>
      <RowActionsMenu label={todo.label} onEdit={onEdit} onDelete={onDelete} />
    </li>
  );
}
