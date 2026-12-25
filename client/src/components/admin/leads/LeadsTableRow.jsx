import { DataTableCell, DataTableRow } from "@/components/admin/DataTableRow";
import { Avatar } from "@/components/shared/Avatar";

// One lead: name and phone.
export function LeadsTableRow({ lead, ...row }) {
  return (
    <DataTableRow label={lead.name} {...row}>
      <DataTableCell>
        <span className="flex min-w-0 items-center gap-3">
          <Avatar name={lead.name} className="size-8 text-[11px]" />
          <span className="truncate font-medium text-ink">{lead.name}</span>
        </span>
      </DataTableCell>
      <DataTableCell>
        <span className="text-text tabular-nums">{lead.phone}</span>
      </DataTableCell>
    </DataTableRow>
  );
}
