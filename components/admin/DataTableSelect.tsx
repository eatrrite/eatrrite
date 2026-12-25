"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { TableCell, TableHead } from "@/components/ui/table";

/** Width of the tick-box column. */
export const SELECT_COLUMN_WIDTH = "2.75rem";

type SelectAllHeadProps = {
  pageIds: string[];
  isSelected: (id: string) => boolean;
  setMany: (ids: string[], checked: boolean) => void;
};

// Header box: ticks every row on the current page. Shows a dash when only some are ticked.
export function SelectAllHead({ pageIds, isSelected, setMany }: SelectAllHeadProps) {
  const ticked = pageIds.filter(isSelected).length;
  const all = pageIds.length > 0 && ticked === pageIds.length;

  return (
    <TableHead className="h-10 pr-0 pl-3.5 sm:h-12 sm:pl-6">
      <Checkbox
        aria-label="Select all rows on this page"
        checked={all}
        indeterminate={ticked > 0 && !all}
        disabled={pageIds.length === 0}
        onCheckedChange={() => setMany(pageIds, !all)}
      />
    </TableHead>
  );
}

// One row's box. Clicks stay here, so ticking a row does not also open it.
export function SelectRowCell({ label, ticked, onTick }: { label: string; ticked: boolean; onTick: () => void }) {
  return (
    <TableCell className="py-2.5 pr-0 pl-3.5 sm:py-3.5 sm:pl-6" onClick={(event) => event.stopPropagation()}>
      <Checkbox aria-label={`Select ${label}`} checked={ticked} onCheckedChange={onTick} />
    </TableCell>
  );
}
