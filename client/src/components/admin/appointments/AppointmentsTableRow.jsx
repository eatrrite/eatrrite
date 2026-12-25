import { format, parseISO } from "date-fns";
import { CircleCheck, RotateCcw, WalletCards } from "lucide-react";
import { DataTableCell, DataTableRow } from "@/components/admin/DataTableRow";
import { Avatar } from "@/components/shared/Avatar";
import { APPOINTMENT_STATUS_LABELS, PAYMENT_STATE_LABELS, PAYMENT_TONES } from "@/constants/admin/appointments";
import { paymentAvatarTone, paymentState } from "@/utils/admin/appointments";
import { formatDate, formatTime } from "@/utils/shared/dateTime";
import { cn } from "cn";

const PAYMENT_ICONS = {
  due: WalletCards,
  done: CircleCheck,
  refunded: RotateCcw,
};

// "Payment due", "Payment done" or "Refunded", under the name.
function PaymentLine({ state }) {
  if (!state) return null;
  const Icon = PAYMENT_ICONS[state];

  return (
    <span className={cn("mt-0.5 inline-flex items-center gap-1 text-xs font-medium", PAYMENT_TONES[state].text)}>
      <Icon aria-hidden className="size-3.5 shrink-0" />
      {PAYMENT_STATE_LABELS[state]}
    </span>
  );
}

// One appointment: the lead with the payment under the name, the date with the time, the status.
// The only colours in the list come from the payment.
export function AppointmentsTableRow({ appointment, ...row }) {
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
