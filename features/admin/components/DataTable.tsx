import type { ReactNode } from "react";
import { SELECT_COLUMN_WIDTH } from "@/features/admin/components/DataTableSelect";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "cn";

/** Width of the ⋮ column at the end of each row. */
const ACTIONS_COLUMN_WIDTH = "3.5rem";

type DataTableProps = {
  columns: { label: string; /** Such as "40%". */ width: string }[];
  /** The tick box that selects the whole page (SelectAllHead). */
  selectAll: ReactNode;
  isEmpty: boolean;
  /** What shows when there are no rows: an EmptyState. */
  empty: ReactNode;
  /** Below lg the table keeps this width and scrolls sideways instead of squashing. */
  minWidthClass?: string;
  /** The pager (ListPagination), under the rows. */
  footer: ReactNode;
  /** The rows: one <XTableRow> each, which writes its own cells. */
  children: ReactNode;
};

// The frame of an admin list: header, rows, pager and empty view. The first column is the tick box
// and the last is the ⋮ menu.
export function DataTable({ columns, selectAll, isEmpty, empty, minWidthClass = "min-w-[28rem]", footer, children }: DataTableProps) {
  return (
    <div className="h-fit self-start overflow-hidden rounded-2xl border border-border/80 bg-card shadow-panel">
      <Table className={cn("table-fixed text-sm sm:text-base lg:min-w-0", minWidthClass)}>
        <colgroup>
          <col style={{ width: SELECT_COLUMN_WIDTH }} />
          {columns.map((column) => <col key={column.label} style={{ width: column.width }} />)}
          <col style={{ width: ACTIONS_COLUMN_WIDTH }} />
        </colgroup>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {selectAll}
            {columns.map((column) => (
              <TableHead key={column.label} className="h-10 truncate px-3 text-left text-[11px] font-semibold tracking-[0.08em] text-primary/70 uppercase sm:h-12 sm:px-6 sm:text-xs">
                {column.label}
              </TableHead>
            ))}
            <TableHead className="h-10 px-2 sm:h-12">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isEmpty ? (
            <TableRow>
              <TableCell colSpan={columns.length + 2} className="px-6 text-center whitespace-normal">{empty}</TableCell>
            </TableRow>
          ) : children}
        </TableBody>
      </Table>
      {footer}
    </div>
  );
}
