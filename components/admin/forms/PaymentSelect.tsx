"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { PaymentStatus } from "@/types/appointment";
import { PAYMENT_STATUSES, PAYMENT_STATUS_LABELS } from "@/features/admin/constants/appointments";

/** Paid, Due or Refunded: the appointment's payment_status. */
export function PaymentSelect({ id, value, onChange }: { id?: string; value: PaymentStatus; onChange: (status: PaymentStatus) => void }) {
  return (
    <Select
      items={PAYMENT_STATUSES.map((option) => ({ value: option, label: PAYMENT_STATUS_LABELS[option] }))}
      value={value}
      onValueChange={(next) => next && onChange(next as PaymentStatus)}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue>{PAYMENT_STATUS_LABELS[value]}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {PAYMENT_STATUSES.map((option) => (
          <SelectItem key={option} value={option}>
            {PAYMENT_STATUS_LABELS[option]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
