"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { PaymentDueBadge } from "@/components/admin/appointments/PaymentDueBadge";
import { Button } from "@/components/ui/button";
import { updatePayment } from "@/services/admin/appointmentsService";
import { paymentState } from "@/utils/admin/appointments";
import { showToast } from "@/utils/shared/showToast";

// The payment in the appointment details: "Mark as paid" while the fee is due, "Mark as refunded"
// once a paid booking is cancelled.
export function AppointmentPayment({ appointment }) {
  const queryClient = useQueryClient();
  const state = paymentState(appointment);
  const payment = useMutation({
    mutationFn: (status) => updatePayment(appointment.id, status),
    onMutate: () => showToast("pending", "Saving…"),
    onSuccess: async (_data, status, toastId) => {
      await queryClient.invalidateQueries();
      showToast("success", `Marked as ${status}`, { id: toastId });
    },
    onError: (error, _values, toastId) => showToast("error", "Payment not updated", { id: toastId, description: error.message }),
  });

  if (state === null) return <p className="m-0 text-sm text-muted-foreground">Not paid (cancelled, nothing owed)</p>;
  if (state === "refunded") return <p className="m-0 text-sm text-muted-foreground">Refunded</p>;

  if (state === "due") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PaymentDueBadge />
        <Button type="button" size="sm" variant="outline" disabled={payment.isPending} onClick={() => payment.mutate("paid")}>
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
        <Button type="button" size="sm" variant="outline" disabled={payment.isPending} onClick={() => payment.mutate("refunded")}>
          <RotateCcw className="size-3.5" />
          Mark as refunded
        </Button>
      ) : null}
    </div>
  );
}
