"use client";

import { SelectRowCell } from "@/components/admin/DataTableSelect";
import { RowActionsMenu } from "@/components/admin/RowActionsMenu";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "cn";

// One row of an admin list: tick box, its cells, then the ⋮ menu. Open and ticked rows are grey;
// only the open one has the teal left edge.
export function DataTableRow({ label, active, ticked, onOpen, onTick, onEdit, onDelete, children }) {
  return (
    <TableRow
      data-state={active || ticked ? "selected" : undefined}
      className={cn(
        "cursor-pointer hover:bg-background has-aria-expanded:bg-background data-[state=selected]:bg-background",
        active && "shadow-[inset_3px_0_0_var(--color-primary)]",
      )}
      onClick={onOpen}
    >
      <SelectRowCell label={label} ticked={ticked} onTick={onTick} />
      {children}
      {/* Clicks stay in this cell, so using the menu does not also open the row. */}
      <TableCell className="px-2 py-2.5 text-right sm:py-3.5" onClick={(event) => event.stopPropagation()}>
        <RowActionsMenu label={label} onEdit={onEdit} onDelete={onDelete} />
      </TableCell>
    </TableRow>
  );
}

export function DataTableCell({ children }) {
  return <TableCell className="truncate px-3 py-2.5 sm:px-6 sm:py-3.5">{children}</TableCell>;
}
