import { APPOINTMENT_STATUS_LABELS } from "@/constants/admin/appointments";
import { STATUS_BADGE_BASE, STATUS_TONES } from "@/constants/admin/styles";
import { cn } from "cn";

const APPOINTMENT_STATUS_TONES = {
  upcoming: "pending",
  completed: "success",
  "not-attended": "muted",
  // Grey, not red: red is kept for what needs action (a payment due), and a cancelled one needs none.
  cancelled: "muted",
};

export function AppointmentStatusBadge({ status }) {
  return (
    <span
      className={cn(
        STATUS_BADGE_BASE,
        STATUS_TONES[APPOINTMENT_STATUS_TONES[status]],
      )}
    >
      {APPOINTMENT_STATUS_LABELS[status]}
    </span>
  );
}
