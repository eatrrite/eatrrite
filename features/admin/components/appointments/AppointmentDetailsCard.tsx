"use client";

import { AppointmentDetails } from "@/features/admin/components/appointments/AppointmentDetails";
import { CardBand } from "@/features/admin/components/CardBand";
import { EditDeleteButtons } from "@/features/admin/components/EditDeleteButtons";
import { EmptyState } from "@/components/shared/EmptyState";
import type { Appointment } from "@/types/appointment";

type AppointmentDetailsCardProps = {
  appointment: Appointment | null;
  onEdit: (appointment: Appointment) => void;
  onDelete: (appointment: Appointment) => void;
};

// The open appointment beside the list. The calendar shows the same details in a side sheet.
export function AppointmentDetailsCard({ appointment, onEdit, onDelete }: AppointmentDetailsCardProps) {
  if (!appointment) {
    return (
      <aside className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6">
        <EmptyState size="sm" image="appointments" title="No appointment selected" description="Pick one from the list to see its details." />
      </aside>
    );
  }

  return (
    <aside className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-panel">
      <CardBand>
        <p className="relative m-0 type-eyebrow text-xl text-accent">Consultation</p>
        <p className="relative m-0 ml-auto text-xs text-white/75">{appointment.service}</p>
      </CardBand>
      <AppointmentDetails key={appointment.id} appointment={appointment} />
      <EditDeleteButtons onEdit={() => onEdit(appointment)} onDelete={() => onDelete(appointment)} />
    </aside>
  );
}
