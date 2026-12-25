"use client";

import { useState } from "react";
import { ListTodo, Plus } from "lucide-react";
import { AdminCard, AdminCardHeader } from "@/features/admin/components/AdminCard";
import { DeleteTodoDialog } from "@/features/admin/components/dashboard/DeleteTodoDialog";
import { TodoFilters } from "@/features/admin/components/dashboard/TodoFilters";
import { TodoFormDialog } from "@/features/admin/components/dashboard/TodoFormDialog";
import { TodoItem } from "@/features/admin/components/dashboard/TodoItem";
import { ListPagination } from "@/features/admin/components/ListPagination";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { usePagination } from "@/features/admin/hooks/usePagination";
import type { Todo, TodoFilters as Filters } from "@/features/admin/types/todos";
import { filterTodos } from "@/features/admin/utils/todos";
import { todayIst } from "@/utils/dateTime";

const PAGE_SIZE = 5;

function TodosEmpty({ hasTodos }: { hasTodos: boolean }) {
  if (hasTodos) return <EmptyState size="sm" image="search" title="No to-dos match" description="Try another day or status." />;
  return <EmptyState size="sm" image="todos" title="Your list is clear" description="Add a to-do to keep track of the day." />;
}

// The dashboard to-do list: filter by day and status, add, tick off, edit and delete.
export function TodoCard({ todos }: { todos: Todo[] }) {
  const today = todayIst();
  const [filters, setFilters] = useState<Filters>({ day: "all", date: today, status: "all" });
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);
  const [deleting, setDeleting] = useState<Todo | null>(null);

  const rows = filterTodos(todos, filters, today);
  const { page, pageCount, pageItems, setPage } = usePagination(rows, PAGE_SIZE, JSON.stringify(filters));
  const doneCount = rows.filter((todo) => todo.done).length;

  function closeForm() {
    setCreating(false);
    setEditing(null);
  }

  return (
    <AdminCard>
      <AdminCardHeader
        icon={<ListTodo className="size-4" />}
        tone="leaf"
        title={filters.day === "today" ? "Today's To-Do" : "To-Do"}
        action={
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted-foreground sm:inline">{doneCount} of {rows.length} done</span>
            <Button type="button" size="sm" className="gap-1" onClick={() => setCreating(true)}>
              <Plus className="size-3.5" />
              Add Todo
            </Button>
          </div>
        }
      />
      <TodoFilters filters={filters} onChange={setFilters} />
      {rows.length === 0 ? <TodosEmpty hasTodos={todos.length > 0} /> : null}
      <ul className="mt-2 divide-y divide-border">
        {pageItems.map((todo) => (
          <TodoItem key={todo.id} todo={todo} onEdit={() => setEditing(todo)} onDelete={() => setDeleting(todo)} />
        ))}
      </ul>
      <ListPagination className="mt-3" page={page} pageCount={pageCount} onPageChange={setPage} />

      {creating || editing ? <TodoFormDialog todo={editing} onClose={closeForm} /> : null}
      {deleting ? <DeleteTodoDialog todo={deleting} onClose={() => setDeleting(null)} /> : null}
    </AdminCard>
  );
}
