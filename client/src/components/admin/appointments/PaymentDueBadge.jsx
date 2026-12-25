import { PAYMENT_STATE_LABELS } from "@/constants/admin/appointments";
import { STATUS_BADGE_BASE, STATUS_TONES } from "@/constants/admin/styles";
import { cn } from "cn";

/** The red "Payment due" chip. */
export function PaymentDueBadge() {
  return <span className={cn(STATUS_BADGE_BASE, STATUS_TONES.danger)}>{PAYMENT_STATE_LABELS.due}</span>;
}
