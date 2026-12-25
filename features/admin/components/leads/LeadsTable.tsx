"use client";

import { DataTable } from "@/features/admin/components/DataTable";
import { SelectAllHead } from "@/features/admin/components/DataTableSelect";
import { LeadsTableRow } from "@/features/admin/components/leads/LeadsTableRow";
import { ListPagination } from "@/features/admin/components/ListPagination";
import { EmptyState } from "@/components/shared/EmptyState";
import { LIST_PAGE_SIZE, usePagination } from "@/features/admin/hooks/usePagination";
import type { BulkSelection } from "@/features/admin/hooks/useBulkSelection";
import type { Lead } from "@/types/lead";

const COLUMNS = [
  { label: "Name", width: "50%" },
  { label: "Phone", width: "50%" },
];

type LeadsTableProps = {
  /** The leads that match the filters. */
  rows: Lead[];
  /** False when there are no leads at all, filters or not. */
  hasLeads: boolean;
  /** Changes with the filters, to go back to page 1. */
  filterKey: string;
  selectedId?: string;
  bulk: BulkSelection<Lead>;
  onOpen: (id: string) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
};

function LeadsEmpty({ hasLeads }: { hasLeads: boolean }) {
  if (hasLeads) return <EmptyState image="search" title="No leads match" description="Try a different search or age filter." />;
  return <EmptyState image="leads" title="No leads yet" description="Leads appear here when someone books on the website, or add one yourself." />;
}

export function LeadsTable({ rows, hasLeads, filterKey, selectedId, bulk, onOpen, onEdit, onDelete }: LeadsTableProps) {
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
