"use client";

import { EmptyState } from "@/components/shared/EmptyState";
import { useCallback, useMemo, useState } from "react";
import { DataTable } from "@/components/admin/DataTable";
import { AppointmentDetailsCard } from "@/components/admin/appointments/AppointmentDetailsCard";
import { AppointmentFormDialog } from "@/components/admin/appointments/AppointmentFormDialog";
import { getAppointmentListColumns } from "@/components/admin/appointments/appointmentColumns";
import { AppointmentsToolbar } from "@/components/admin/appointments/AppointmentsToolbar";
import { AppointmentBulkBar } from "@/components/admin/appointments/AppointmentBulkBar";
import { ConfirmationModal } from "@/components/admin/ConfirmationModal";
import { StickyToolbar } from "@/components/admin/StickyToolbar";
import { useBulkSelection } from "@/features/admin/hooks/useBulkSelection";
import { useCreateRequest } from "@/features/admin/hooks/useCreateRequest";
import { useAppointmentTableActions } from "@/features/admin/hooks/useAppointmentTableActions";
import { useSelectedRow } from "@/features/admin/hooks/useSelectedRow";
import { DETAILS_PANEL_CLASS, useDetailsPanel } from "@/features/admin/hooks/useDetailsPanel";
import { APPOINTMENT_LIST_DEFAULT_FILTERS } from "@/features/admin/constants/appointments";
import { useAdminStore } from "@/features/admin/stores/useAdminStore";
import type { Appointment } from "@/types/appointment";
import { filterAppointments, paymentState } from "@/features/admin/utils/appointments";
import { PAYMENT_STATE_LABELS } from "@/features/admin/constants/appointments";

// ", payment due" / ", refund due" … for screen readers, after the name and slot.
const paymentLabel = (item: Appointment) => {
  const state = paymentState(item);
  return state ? `, ${PAYMENT_STATE_LABELS[state].toLowerCase()}` : "";
};

export function AppointmentsTable() {
  const appointments = useAdminStore((s) => s.appointments);
  const leads = useAdminStore((s) => s.leads);
  const actions = useAppointmentTableActions();
  const [filters, setFilters] = useState(APPOINTMENT_LIST_DEFAULT_FILTERS);
  const rows = useMemo(
    () => filterAppointments(appointments, leads, filters),
    [appointments, leads, filters],
  );
  const getId = useCallback((item: Appointment) => item.id, []);
  const [selectedId, selectRow, selected] = useSelectedRow(rows, getId);
  const { ref: detailsRef, reveal: revealDetails } = useDetailsPanel();
  // "Add appointment" in the page header opens the form here.
  useCreateRequest("appointment", actions.startCreate);
  const bulk = useBulkSelection(rows, getId);
  const { getLead } = actions;
  const columns = useMemo(
    () => getAppointmentListColumns((id) => getLead(id)?.name ?? "Unknown"),
    [getLead],
  );

  return (
    <div className="space-y-4">
      <StickyToolbar>
        <AppointmentsToolbar filters={filters} onChange={setFilters} />
      </StickyToolbar>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <DataTable
          columns={columns}
          rows={rows}
          getRowId={getId}
          selectedRowId={selectedId}
          onRowSelect={(item) => {
            selectRow(item.id);
            revealDetails();
          }}
          resetKey={JSON.stringify(filters)}
          selection={bulk.selection}
          rowActions={(item) => ({ onEdit: () => actions.startEdit(item), onDelete: () => actions.remove(item) })}
          rowLabel={(item) => `${getLead(item.leadId)?.name ?? "Unknown"}, ${item.date} ${item.time}${paymentLabel(item)}`}
          empty={
            appointments.length === 0 ? (
              <EmptyState image="appointments" title="No appointments yet" description="Website bookings appear here after payment, or add one yourself." />
            ) : (
              <EmptyState image="search" title="No appointments match" description="Try a different search, status or date filter." />
            )
          }
        />
        <div ref={detailsRef} className={DETAILS_PANEL_CLASS}>
          <AppointmentDetailsCard
            appointment={selected}
            leadName={
              selected
                ? (actions.getLead(selected.leadId)?.name ?? "Unknown")
                : ""
            }
            onEdit={() => selected && actions.startEdit(selected)}
            onDelete={() => selected && actions.remove(selected)}
          />
        </div>
      </div>
      <AppointmentFormDialog
        open={actions.open}
        appointment={actions.editing}
        leads={leads}
        onClose={() => actions.setOpen(false)}
        onSave={actions.save}
      />
      <AppointmentBulkBar selected={bulk.selectedRows} ask={actions.ask} onDone={bulk.clear} />
      {actions.confirmProps ? (
        <ConfirmationModal {...actions.confirmProps} />
      ) : null}
    </div>
  );
}
