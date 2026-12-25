"use client";

import { AppointmentsTableRow } from "@/components/admin/appointments/AppointmentsTableRow";
import { DataTable } from "@/components/admin/DataTable";
import { SelectAllHead } from "@/components/admin/DataTableSelect";
import { ListPagination } from "@/components/admin/ListPagination";
import { EmptyState } from "@/components/shared/EmptyState";
import { LIST_PAGE_SIZE, usePagination } from "@/hooks/admin/usePagination";

const COLUMNS = [
  { label: "Lead name", width: "40%" },
  { label: "Date", width: "30%" },
  { label: "Status", width: "30%" },
];

function AppointmentsEmpty({ hasAppointments }) {
  if (hasAppointments) return <EmptyState image="search" title="No appointments match" description="Try a different search, status or date filter." />;
  return <EmptyState image="appointments" title="No appointments yet" description="Website bookings appear here after payment, or add one yourself." />;
}

export function AppointmentsTable({ rows, hasAppointments, filterKey, selectedId, bulk, onOpen, onEdit, onDelete }) {
  const { page, pageCount, pageItems, setPage } = usePagination(rows, LIST_PAGE_SIZE, filterKey);

  return (
    <DataTable
      columns={COLUMNS}
      selectAll={<SelectAllHead pageIds={pageItems.map((item) => item.id)} isSelected={bulk.isSelected} setMany={bulk.setMany} />}
      isEmpty={rows.length === 0}
      empty={<AppointmentsEmpty hasAppointments={hasAppointments} />}
      footer={<ListPagination className="border-t border-border px-4 py-3" page={page} pageCount={pageCount} onPageChange={setPage} />}
    >
      {pageItems.map((item) => (
        <AppointmentsTableRow
          key={item.id}
          appointment={item}
          active={item.id === selectedId}
          ticked={bulk.isSelected(item.id)}
          onOpen={() => onOpen(item.id)}
          onTick={() => bulk.toggle(item.id)}
          onEdit={() => onEdit(item)}
          onDelete={() => onDelete(item)}
        />
      ))}
    </DataTable>
  );
}
