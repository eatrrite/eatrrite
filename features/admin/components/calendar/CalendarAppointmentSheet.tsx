"use client";

import { AppointmentDetails } from "@/features/admin/components/appointments/AppointmentDetails";
import { EditDeleteButtons } from "@/features/admin/components/EditDeleteButtons";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { Appointment } from "@/types/appointment";

type CalendarAppointmentSheetProps = {
  /** The open appointment; null keeps the sheet closed. */
  appointment: Appointment | null;
  onClose: () => void;
  onEdit: (appointment: Appointment) => void;
  onDelete: (appointment: Appointment) => void;
};

export function CalendarAppointmentSheet({ appointment, onClose, onEdit, onDelete }: CalendarAppointmentSheetProps) {
  return (
    <Sheet open={Boolean(appointment)} onOpenChange={(open) => (open ? undefined : onClose())}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border pr-12">
          <SheetTitle className="font-heading text-xl font-bold">Appointment details</SheetTitle>
        </SheetHeader>
        {appointment ? (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <AppointmentDetails key={appointment.id} appointment={appointment} />
            </div>
            <SheetFooter className="pt-0">
              <EditDeleteButtons onEdit={() => onEdit(appointment)} onDelete={() => onDelete(appointment)} />
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
