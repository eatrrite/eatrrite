"use client";

import { format, parseISO } from "date-fns";
import { CircleCheck, RotateCcw, WalletCards } from "lucide-react";
import { DataTableCell, DataTableRow } from "@/components/admin/DataTableRow";
import { Avatar } from "@/components/shared/Avatar";
import { APPOINTMENT_STATUS_LABELS, PAYMENT_STATE_LABELS, PAYMENT_TONES } from "@/features/admin/constants/appointments";
import type { PaymentState } from "@/features/admin/types/appointments";
import { paymentAvatarTone, paymentState } from "@/features/admin/utils/appointments";
import type { Appointment } from "@/types/appointment";
import { formatDate, formatTime } from "@/utils/dateTime";
import { cn } from "cn";

const PAYMENT_ICONS: Record<PaymentState, typeof CircleCheck> = {
  due: WalletCards,
  done: CircleCheck,
  refunded: RotateCcw,
};

// "Payment due", "Payment done" or "Refunded", under the name.
function PaymentLine({ state }: { state: PaymentState | null }) {
  if (!state) return null;
  const Icon = PAYMENT_ICONS[state];

  return (
    <span className={cn("mt-0.5 inline-flex items-center gap-1 text-xs font-medium", PAYMENT_TONES[state].text)}>
      <Icon aria-hidden className="size-3.5 shrink-0" />
      {PAYMENT_STATE_LABELS[state]}
    </span>
  );
}

type AppointmentsTableRowProps = {
  appointment: Appointment;
  active: boolean;
  ticked: boolean;
  onOpen: () => void;
  onTick: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

// One appointment: the lead with the payment under the name, the date with the time, the status.
// The only colours in the list come from the payment.
export function AppointmentsTableRow({ appointment, ...row }: AppointmentsTableRowProps) {
  const { leadName, time, status } = appointment;
  const date = parseISO(appointment.date);
  const label = `${leadName}, ${formatDate(appointment.date)} at ${formatTime(time)}`;

  return (
    <DataTableRow label={label} {...row}>
      <DataTableCell>
        <span className="flex min-w-0 items-center gap-3">
          <Avatar name={leadName} toneClass={paymentAvatarTone(appointment)} className="size-8 text-[11px]" />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate font-medium text-ink">{leadName}</span>
            <PaymentLine state={paymentState(appointment)} />
          </span>
        </span>
      </DataTableCell>
      <DataTableCell>
        <span className="flex flex-col leading-tight">
          <span className="truncate text-ink">{format(date, "d MMM yyyy")}</span>
          <span className="mt-0.5 truncate text-xs text-muted-foreground">
            {format(date, "EEE")} · {formatTime(time)}
          </span>
        </span>
      </DataTableCell>
      <DataTableCell>
        <span className="truncate text-ink">{APPOINTMENT_STATUS_LABELS[status]}</span>
      </DataTableCell>
    </DataTableRow>
  );
}
