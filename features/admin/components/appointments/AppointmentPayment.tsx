"use client";

import { CheckCircle2, RotateCcw } from "lucide-react";
import { PaymentDueBadge } from "@/features/admin/components/appointments/PaymentDueBadge";
import { Button } from "@/components/ui/button";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { setPaymentAction } from "@/features/admin/services/appointmentActions";
import { paymentState } from "@/features/admin/utils/appointments";
import type { Appointment } from "@/types/appointment";

// The payment in the appointment details: "Mark as paid" while the fee is due, "Mark as refunded"
// once a paid booking is cancelled.
export function AppointmentPayment({ appointment }: { appointment: Appointment }) {
  const { saving, save } = useAdminSave();
  const state = paymentState(appointment);
  const markPaid = () => save(() => setPaymentAction(appointment.id, "paid"), { done: "Marked as paid", failed: "Payment not updated" });
  const markRefunded = () => save(() => setPaymentAction(appointment.id, "refunded"), { done: "Marked as refunded", failed: "Payment not updated" });

  if (state === null) return <p className="m-0 text-sm text-muted-foreground">Not paid (cancelled, nothing owed)</p>;
  if (state === "refunded") return <p className="m-0 text-sm text-muted-foreground">Refunded</p>;

  if (state === "due") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PaymentDueBadge />
        <Button type="button" size="sm" variant="outline" disabled={saving} onClick={markPaid}>
          <CheckCircle2 className="size-3.5" />
          Mark as paid
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="m-0 flex items-center gap-1.5 text-sm text-foreground">
        <CheckCircle2 className="size-4 text-primary" />
        Paid
      </p>
      {appointment.status === "cancelled" ? (
        <Button type="button" size="sm" variant="outline" disabled={saving} onClick={markRefunded}>
          <RotateCcw className="size-3.5" />
          Mark as refunded
        </Button>
      ) : null}
    </div>
  );
}
