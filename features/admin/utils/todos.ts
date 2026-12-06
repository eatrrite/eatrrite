import type { Todo, TodoFilters } from "@/features/admin/types/todos";
import { addDays } from "@/features/appointment/utils/time";

// The dashboard to-do list's filters.

/** The India date a day filter points at, or null for "all to-dos". */
function todoFilterDate(filters: TodoFilters, today: string): string | null {
  if (filters.day === "today") return today;
  if (filters.day === "yesterday") return addDays(today, -1);
  if (filters.day === "date") return filters.date;
  return null;
}

function matchesStatus(todo: Todo, status: TodoFilters["status"]): boolean {
  if (status === "all") return true;
  return todo.done === (status === "completed");
}

/** To-dos for the chosen day (or all) and status, pending first. */
export function filterTodos(todos: Todo[], filters: TodoFilters, today: string): Todo[] {
  const day = todoFilterDate(filters, today);
  const shown = todos.filter((todo) => (day === null || todo.date === day) && matchesStatus(todo, filters.status));
  return shown.sort((a, b) => Number(a.done) - Number(b.done));
}
