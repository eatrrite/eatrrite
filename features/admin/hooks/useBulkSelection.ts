"use client";

import { useState } from "react";

/** Ticked rows, for bulk actions. */
export type BulkSelection<T> = {
  selectedRows: T[];
  isSelected: (id: string) => boolean;
  toggle: (id: string) => void;
  /** Ticks or unticks several rows at once (the header box: the rows on the current page). */
  setMany: (ids: string[], checked: boolean) => void;
  clear: () => void;
};

// Ticks live here, not in the table, so they survive moving between pages. Only rows still in
// `rows` count: a deleted row drops out, and a row hidden by a filter is left out of the bulk
// action until the filter shows it again.
export function useBulkSelection<T extends { id: string }>(rows: T[]): BulkSelection<T> {
  const [picked, setPicked] = useState<string[]>([]);

  function setMany(ids: string[], checked: boolean) {
    const others = picked.filter((id) => !ids.includes(id));
    setPicked(checked ? [...others, ...ids] : others);
  }

  return {
    selectedRows: rows.filter((row) => picked.includes(row.id)),
    isSelected: (id) => picked.includes(id),
    toggle: (id) => setMany([id], !picked.includes(id)),
    setMany,
    clear: () => setPicked([]),
  };
}
