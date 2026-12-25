"use client";

import { Check } from "lucide-react";
import { RowActionsMenu } from "@/features/admin/components/RowActionsMenu";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { setTodoDoneAction } from "@/features/admin/services/todoActions";
import type { Todo } from "@/features/admin/types/todos";
import { cn } from "cn";

type TodoItemProps = { todo: Todo; onEdit: () => void; onDelete: () => void };

// One to-do: tap to mark it done or pending; the ⋮ menu edits or deletes it.
export function TodoItem({ todo, onEdit, onDelete }: TodoItemProps) {
  const { saving, save } = useAdminSave();

  function toggle() {
    save(() => setTodoDoneAction(todo.id, !todo.done), { done: todo.done ? "Marked as pending" : "Marked as done", failed: "To-do not updated" });
  }

  return (
    <li className="flex items-center gap-2">
      <button
        type="button"
        aria-pressed={todo.done}
        disabled={saving}
        onClick={toggle}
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
