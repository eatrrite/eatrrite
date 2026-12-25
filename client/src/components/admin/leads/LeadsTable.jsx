"use client";

import { DataTable } from "@/components/admin/DataTable";
import { SelectAllHead } from "@/components/admin/DataTableSelect";
import { LeadsTableRow } from "@/components/admin/leads/LeadsTableRow";
import { ListPagination } from "@/components/admin/ListPagination";
import { EmptyState } from "@/components/shared/EmptyState";
import { LIST_PAGE_SIZE, usePagination } from "@/hooks/admin/usePagination";

const COLUMNS = [
  { label: "Name", width: "50%" },
  { label: "Phone", width: "50%" },
];

function LeadsEmpty({ hasLeads }) {
  if (hasLeads) return <EmptyState image="search" title="No leads match" description="Try a different search or age filter." />;
  return <EmptyState image="leads" title="No leads yet" description="Leads appear here when someone books on the website, or add one yourself." />;
}

export function LeadsTable({ rows, hasLeads, filterKey, selectedId, bulk, onOpen, onEdit, onDelete }) {
  const { page, pageCount, pageItems, setPage } = usePagination(rows, LIST_PAGE_SIZE, filterKey);

  return (
    <DataTable
      columns={COLUMNS}
      selectAll={<SelectAllHead pageIds={pageItems.map((lead) => lead.id)} isSelected={bulk.isSelected} setMany={bulk.setMany} />}
      isEmpty={rows.length === 0}
      empty={<LeadsEmpty hasLeads={hasLeads} />}
      minWidthClass="min-w-[18rem]"
      footer={<ListPagination className="border-t border-border px-4 py-3" page={page} pageCount={pageCount} onPageChange={setPage} />}
    >
      {pageItems.map((lead) => (
        <LeadsTableRow
          key={lead.id}
          lead={lead}
          active={lead.id === selectedId}
          ticked={bulk.isSelected(lead.id)}
          onOpen={() => onOpen(lead.id)}
          onTick={() => bulk.toggle(lead.id)}
          onEdit={() => onEdit(lead)}
          onDelete={() => onDelete(lead)}
        />
      ))}
    </DataTable>
  );
}
