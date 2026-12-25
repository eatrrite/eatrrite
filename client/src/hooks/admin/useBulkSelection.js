"use client";

import { useState } from "react";

// Ticks live here, not in the table, so they survive moving between pages. Only rows still in
// `rows` count: a deleted row drops out, and a row hidden by a filter is left out of the bulk
// action until the filter shows it again.
export function useBulkSelection(rows) {
  const [picked, setPicked] = useState([]);

  function setMany(ids, checked) {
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
