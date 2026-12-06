import type { ReactNode } from "react";

export type DataTableAlign = "left" | "center" | "right";

export type DataTableColumn<T> = {
  key: string;
  header: string;
  /** Column share of the row. Values are normalized to total 100%. */
  width: number;
  align?: DataTableAlign;
  cell: (row: T) => ReactNode;
};

/** The ticked rows of a table, for bulk actions. */
export type TableSelection = {
  isSelected: (id: string) => boolean;
  toggle: (id: string) => void;
  /** Ticks or unticks a set of rows at once (the header box: the rows on the current page). */
  setMany: (ids: string[], checked: boolean) => void;
};
