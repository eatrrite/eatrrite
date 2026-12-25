"use client";

import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { AdminPage } from "@/features/admin/components/AdminPage";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { AppointmentDetailsCard } from "@/features/admin/components/appointments/AppointmentDetailsCard";
import { AppointmentFormDialog } from "@/features/admin/components/appointments/AppointmentFormDialog";
import { AppointmentsTable } from "@/features/admin/components/appointments/AppointmentsTable";
import { AppointmentsToolbar } from "@/features/admin/components/appointments/AppointmentsToolbar";
import { CompleteAppointmentsDialog } from "@/features/admin/components/appointments/CompleteAppointmentsDialog";
import { DeleteAppointmentsDialog } from "@/features/admin/components/appointments/DeleteAppointmentsDialog";
import { BulkActionBar } from "@/features/admin/components/BulkActionBar";
import { DetailsPanel, showDetails } from "@/features/admin/components/DetailsPanel";
import { StickyToolbar } from "@/features/admin/components/StickyToolbar";
import { Button } from "@/components/ui/button";
import { APPOINTMENT_LIST_DEFAULT_FILTERS } from "@/features/admin/constants/appointments";
import { useBulkSelection } from "@/features/admin/hooks/useBulkSelection";
import { useSelectedRow } from "@/features/admin/hooks/useSelectedRow";
import type { BookingConfig } from "@/features/admin/types/appointments";
import { filterAppointments } from "@/features/admin/utils/appointments";
import type { Appointment } from "@/types/appointment";
import type { Lead } from "@/types/lead";

type AppointmentsPageProps = { appointments: Appointment[]; leads: Lead[]; config: BookingConfig };

// The appointments: a list with filters, the open one's details beside it, and the dialogs.
export function AppointmentsPage({ appointments, leads, config }: AppointmentsPageProps) {
  const [filters, setFilters] = useState(APPOINTMENT_LIST_DEFAULT_FILTERS);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [deleting, setDeleting] = useState<Appointment[]>([]);
  const [completing, setCompleting] = useState(false);
  const detailsRef = useRef<HTMLDivElement>(null);

  const rows = filterAppointments(appointments, filters);
  const { selected, select } = useSelectedRow(rows);
  const bulk = useBulkSelection(rows);

  function open(id: string) {
    select(id);
    showDetails(detailsRef.current);
  }

  function closeForm() {
    setCreating(false);
    setEditing(null);
  }

  return (
    <AdminPage>
      <AdminPageHeader eyebrow="Appointments" title="Consultation schedule" description="Every appointment belongs to a lead. Bookings made on the website appear here after payment.">
        {/* An appointment needs a lead, so Add waits for the first one. */}
        <Button type="button" className="gap-1.5" disabled={leads.length === 0} onClick={() => setCreating(true)}>
          <Plus className="size-4" />
          Add appointment
        </Button>
      </AdminPageHeader>

      <div className="space-y-4">
        <StickyToolbar>
          <AppointmentsToolbar filters={filters} onChange={setFilters} />
        </StickyToolbar>
        <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <AppointmentsTable
            rows={rows}
            hasAppointments={appointments.length > 0}
            filterKey={JSON.stringify(filters)}
            selectedId={selected?.id}
            bulk={bulk}
            onOpen={open}
            onEdit={setEditing}
            onDelete={(item) => setDeleting([item])}
          />
          <DetailsPanel ref={detailsRef}>
            <AppointmentDetailsCard appointment={selected} onEdit={setEditing} onDelete={(item) => setDeleting([item])} />
          </DetailsPanel>
        </div>
        <BulkActionBar count={bulk.selectedRows.length} noun="appointment" onClear={bulk.clear}>
          <Button type="button" variant="secondary" size="sm" onClick={() => setCompleting(true)}>Mark as completed</Button>
          <Button type="button" variant="destructive" size="sm" onClick={() => setDeleting(bulk.selectedRows)}>Delete selected</Button>
        </BulkActionBar>
      </div>

      {creating || editing ? (
        <AppointmentFormDialog appointment={editing} appointments={appointments} leads={leads} config={config} onClose={closeForm} onSaved={select} />
      ) : null}
      {deleting.length > 0 ? <DeleteAppointmentsDialog appointments={deleting} onClose={() => setDeleting([])} /> : null}
      {completing ? <CompleteAppointmentsDialog selected={bulk.selectedRows} onClose={() => setCompleting(false)} onDone={bulk.clear} /> : null}
    </AdminPage>
  );
}
