// The dashboard to-do list (er_todos) and its filters.

export type Todo = {
  id: string;
  label: string;
  done: boolean;
  /** The India date (YYYY-MM-DD) the to-do belongs to. */
  date: string;
};

export type TodoInput = {
  label: string;
};

export type TodoDayFilter = "today" | "yesterday" | "date" | "all";
export type TodoStatusFilter = "all" | "pending" | "completed";
export type TodoFilters = { day: TodoDayFilter; date: string; status: TodoStatusFilter };
