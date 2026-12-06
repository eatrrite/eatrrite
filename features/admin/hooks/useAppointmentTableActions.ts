"use client";

import { useState } from "react";
import { useAppointmentSave } from "@/features/admin/hooks/useAppointmentSave";
import { useConfirmDialog } from "@/features/admin/hooks/useConfirmDialog";
import { useAdminStore } from "@/features/admin/stores/useAdminStore";
import type { Appointment, AppointmentInput } from "@/types/appointment";

/** Create/edit/delete handlers for the appointments table. */
export function useAppointmentTableActions() {
  const getLead = useAdminStore((s) => s.getLead);
  const deleteAppointment = useAdminStore((s) => s.deleteAppointment);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const { ask, props: confirmProps } = useConfirmDialog();
  const saveWithToast = useAppointmentSave();

  // Resolves true when saved, so the form closes only then and keeps the entries otherwise.
  const save = (input: AppointmentInput) => saveWithToast(input, editing);

  const remove = (item: Appointment) => {
    const name = getLead(item.leadId)?.name ?? "this appointment";
    ask({
      title: "Delete appointment?",
      description: `Removes the consultation for ${name} on ${item.date} at ${item.time}.`,
      confirmLabel: "Delete appointment",
      onConfirm: () => {
        deleteAppointment(item.id, {
          title: "Appointment deleted",
          description: `Consultation for ${name} on ${item.date} at ${item.time} was removed.`,
        });
      },
    });
  };

  const startCreate = () => {
    setEditing(null);
    setOpen(true);
  };

  const startEdit = (item: Appointment) => {
    setEditing(item);
    setOpen(true);
  };

  return {
    getLead,
    ask,
    open,
    editing,
    confirmProps,
    setOpen,
    save,
    remove,
    startCreate,
    startEdit,
  };
}
