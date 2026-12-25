import type { ReactNode } from "react";
import { CalendarDays, Clock3, Link2, NotebookPen, Salad, Wallet, type LucideIcon } from "lucide-react";
import { AppointmentMeetLink } from "@/features/admin/components/appointments/AppointmentMeetLink";
import { AppointmentPayment } from "@/features/admin/components/appointments/AppointmentPayment";
import { AppointmentQuestionnaire } from "@/features/admin/components/appointments/AppointmentQuestionnaire";
import { AppointmentStatusBadge } from "@/features/admin/components/appointments/AppointmentStatusBadge";
import { RecordDates } from "@/features/admin/components/RecordDates";
import type { Appointment } from "@/types/appointment";
import { formatDate, formatTime } from "@/utils/dateTime";

function DetailRow({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="border-t border-border/70 pt-3 first:border-t-0 first:pt-0">
      <p className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </p>
      {children}
    </div>
  );
}

// Everything about one appointment. Used by the Appointments page and the Calendar's side sheet.
export function AppointmentDetails({ appointment }: { appointment: Appointment }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-accent/25 text-ink">
          <CalendarDays className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-lg font-bold text-foreground">{appointment.leadName}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-muted-foreground">
            <span>{formatDate(appointment.date)}</span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock3 className="size-3.5" />
              {formatTime(appointment.time)}
            </span>
          </p>
        </div>
        <AppointmentStatusBadge status={appointment.status} />
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-background px-3.5 py-3">
        <DetailRow icon={Salad} label="Service">
          <p className="text-sm leading-snug text-foreground">{appointment.service}</p>
        </DetailRow>
        <DetailRow icon={Wallet} label="Payment">
          <AppointmentPayment appointment={appointment} />
        </DetailRow>
        <DetailRow icon={Link2} label="Google Meet">
          <AppointmentMeetLink appointment={appointment} />
        </DetailRow>
        <DetailRow icon={NotebookPen} label="Notes">
          {appointment.notes ? (
            <p className="text-sm leading-snug whitespace-pre-line text-foreground">{appointment.notes}</p>
          ) : (
            <p className="text-sm text-muted-foreground">No notes added</p>
          )}
        </DetailRow>
      </div>

      <AppointmentQuestionnaire appointment={appointment} />
      <RecordDates createdAt={appointment.createdAt} updatedAt={appointment.updatedAt} />
    </div>
  );
}
