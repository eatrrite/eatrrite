"use client";

import { AppointmentsTableRow } from "@/features/admin/components/appointments/AppointmentsTableRow";
import { DataTable } from "@/features/admin/components/DataTable";
import { SelectAllHead } from "@/features/admin/components/DataTableSelect";
import { ListPagination } from "@/features/admin/components/ListPagination";
import { EmptyState } from "@/components/shared/EmptyState";
import type { BulkSelection } from "@/features/admin/hooks/useBulkSelection";
import { LIST_PAGE_SIZE, usePagination } from "@/features/admin/hooks/usePagination";
import type { Appointment } from "@/types/appointment";

const COLUMNS = [
  { label: "Lead name", width: "40%" },
  { label: "Date", width: "30%" },
  { label: "Status", width: "30%" },
];

type AppointmentsTableProps = {
  /** The appointments that match the filters. */
  rows: Appointment[];
  /** False when there are no appointments at all, filters or not. */
  hasAppointments: boolean;
  /** Changes with the filters, to go back to page 1. */
  filterKey: string;
  selectedId?: string;
  bulk: BulkSelection<Appointment>;
  onOpen: (id: string) => void;
  onEdit: (appointment: Appointment) => void;
  onDelete: (appointment: Appointment) => void;
};

function AppointmentsEmpty({ hasAppointments }: { hasAppointments: boolean }) {
  if (hasAppointments) return <EmptyState image="search" title="No appointments match" description="Try a different search, status or date filter." />;
  return <EmptyState image="appointments" title="No appointments yet" description="Website bookings appear here after payment, or add one yourself." />;
}

export function AppointmentsTable({ rows, hasAppointments, filterKey, selectedId, bulk, onOpen, onEdit, onDelete }: AppointmentsTableProps) {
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
