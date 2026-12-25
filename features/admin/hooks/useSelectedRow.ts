"use client";

import { useSearchParams } from "next/navigation";

// The row open in the details card. `?id=` in the address is the only record of it, so links in
// emails and WhatsApp open the right one. Without it, or when the filters hide that row, the first
// row is open.
export function useSelectedRow<T extends { id: string }>(rows: T[]) {
  const id = useSearchParams().get("id");
  const selected = rows.find((row) => row.id === id) ?? rows[0] ?? null;

  // Changes the address without asking the server for the page again.
  function select(nextId: string) {
    window.history.replaceState(null, "", `?id=${nextId}`);
  }

  return { selected, select };
}
