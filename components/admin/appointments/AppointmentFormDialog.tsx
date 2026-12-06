"use client";

import { AppointmentFormBody, type AppointmentFormBodyProps } from "@/components/admin/appointments/AppointmentFormBody";
import { Dialog, DialogContent } from "@/components/ui/dialog";

type AppointmentFormDialogProps = AppointmentFormBodyProps & {
  open: boolean;
};

// The form mounts afresh for each appointment, so it never shows the last one's values.
export function AppointmentFormDialog({
  open,
  appointment,
  defaults,
  leads,
  onClose,
  onSave,
}: AppointmentFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? onClose() : null)}>
      <DialogContent className="sm:max-w-2xl" showCloseButton>
        {open ? (
          <AppointmentFormBody
            key={appointment?.id ?? `new-${defaults?.date}-${defaults?.time}`}
            appointment={appointment}
            defaults={defaults}
            leads={leads}
            onClose={onClose}
            onSave={onSave}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
