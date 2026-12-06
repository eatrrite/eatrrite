"use client";

import { AppointmentLeadField } from "@/components/admin/appointments/AppointmentLeadField";
import { AppointmentServiceField } from "@/components/admin/appointments/AppointmentServiceField";
import { ChoiceChips } from "@/components/admin/forms/ChoiceChips";
import { DatePicker } from "@/components/admin/forms/DatePicker";
import { PaymentSelect } from "@/components/admin/forms/PaymentSelect";
import { TimeSelect } from "@/components/admin/forms/TimeSelect";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { APPOINTMENT_STATUSES, APPOINTMENT_STATUS_LABELS, PAYMENT_STATUS_HINTS } from "@/features/admin/constants/appointments";
import type { AppointmentInput } from "@/types/appointment";
import type { Lead } from "@/types/lead";

type AppointmentBasicsFieldsProps = {
  value: AppointmentInput;
  leads: Lead[];
  onChange: (next: AppointmentInput) => void;
  onLeadChange: (leadId: string) => void;
  onDateChange: (date: string) => void;
  /** Start times the schedule allows on the chosen date. */
  timeOptions: string[];
  slotError: string | null;
};

// The line under the time: the day has no times, or the chosen time breaks a rule.
function TimeHint({ noTimes, slotError }: { noTimes: boolean; slotError: string | null }) {
  if (noTimes) return <p className="m-0 text-xs text-muted-foreground">Closed or fully booked on this day.</p>;
  if (slotError) return <p className="m-0 text-xs text-alert-text">{slotError}</p>;
  return null;
}

export function AppointmentBasicsFields({
  value,
  leads,
  onChange,
  onLeadChange,
  onDateChange,
  timeOptions,
  slotError,
}: AppointmentBasicsFieldsProps) {
  const set = <K extends keyof AppointmentInput>(
    key: K,
    next: AppointmentInput[K],
  ) => onChange({ ...value, [key]: next });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <AppointmentLeadField leadId={value.leadId} leads={leads} onChange={onLeadChange} />

      <div className="space-y-2">
        <Label htmlFor="apt-date">Date</Label>
        <DatePicker id="apt-date" value={value.date} onChange={onDateChange} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="apt-time">Time</Label>
        <TimeSelect id="apt-time" value={value.time} options={timeOptions} disabled={!value.date || timeOptions.length === 0} onChange={(time) => set("time", time)} />
        <TimeHint noTimes={Boolean(value.date) && timeOptions.length === 0} slotError={slotError} />
      </div>

      <AppointmentServiceField service={value.service} onChange={(service) => set("service", service)} />

      <div className="space-y-2">
        <Label htmlFor="apt-payment">Payment</Label>
        <PaymentSelect id="apt-payment" value={value.paymentStatus} onChange={(status) => set("paymentStatus", status)} />
        <p className="m-0 text-xs text-muted-foreground">{PAYMENT_STATUS_HINTS[value.paymentStatus]}</p>
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label>Status</Label>
        <ChoiceChips
          options={APPOINTMENT_STATUSES}
          value={[value.status]}
          labelFor={(status) => APPOINTMENT_STATUS_LABELS[status as AppointmentInput["status"]]}
          onChange={([status]) => set("status", status as AppointmentInput["status"])}
        />
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="apt-notes">
          Notes <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="apt-notes"
          rows={3}
          placeholder="Anything to remember for this consultation"
          value={value.notes ?? ""}
          onChange={(e) => set("notes", e.target.value || undefined)}
        />
      </div>
    </div>
  );
}
