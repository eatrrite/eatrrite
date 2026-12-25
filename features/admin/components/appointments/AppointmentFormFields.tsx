"use client";

import { DatePicker } from "@/features/admin/components/forms/DatePicker";
import { TimeSelect } from "@/features/admin/components/forms/TimeSelect";
import { ChoiceChips } from "@/components/shared/form/ChoiceChips";
import { Field } from "@/components/shared/form/Field";
import { SelectField } from "@/components/shared/form/SelectField";
import { TextAreaField } from "@/components/shared/form/TextAreaField";
import { APPOINTMENT_STATUSES, APPOINTMENT_STATUS_LABELS, PAYMENT_STATUSES, PAYMENT_STATUS_LABELS } from "@/features/admin/constants/appointments";
import type { BookingConfig } from "@/features/admin/types/appointments";
import { paymentHint } from "@/features/admin/utils/appointmentForm";
import type { AppointmentInput, AppointmentStatus } from "@/types/appointment";
import type { Lead } from "@/types/lead";
import { toOptions } from "@/utils/toOptions";

const PAYMENT_OPTIONS = PAYMENT_STATUSES.map((status) => ({ value: status, label: PAYMENT_STATUS_LABELS[status] }));

type AppointmentFormFieldsProps = {
  values: AppointmentInput;
  leads: Lead[];
  config: BookingConfig;
  /** Start times that can be picked on the chosen date. */
  times: string[];
  slotError: string | null;
  onChange: (changes: Partial<AppointmentInput>) => void;
  onDateChange: (date: string) => void;
};

// The line under the time: the day has no times, or the chosen time breaks a rule.
function TimeHint({ closed, slotError }: { closed: boolean; slotError: string | null }) {
  if (closed) return <>Closed or fully booked on this day.</>;
  if (slotError) return <span className="text-alert-text">{slotError}</span>;
  return null;
}

export function AppointmentFormFields({ values, leads, config, times, slotError, onChange, onDateChange }: AppointmentFormFieldsProps) {
  const leadOptions = leads.map((lead) => ({ value: lead.id, label: `${lead.name} · ${lead.phone}` }));
  // An appointment keeps its service even after that service was renamed.
  const services = config.services.includes(values.service) || !values.service ? config.services : [...config.services, values.service];
  const closed = Boolean(values.date) && times.length === 0;

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <SelectField id="apt-lead" label="Lead" placeholder="Choose who this is for" className="sm:col-span-2" options={leadOptions} value={values.leadId} onChange={(leadId) => onChange({ leadId })} />
      <Field id="apt-date" label="Date">
        <DatePicker id="apt-date" value={values.date} onChange={onDateChange} />
      </Field>
      <Field id="apt-time" label="Time" hint={<TimeHint closed={closed} slotError={slotError} />}>
        <TimeSelect id="apt-time" value={values.time} options={times} disabled={!values.date || closed} onChange={(time) => onChange({ time })} />
      </Field>
      <SelectField id="apt-service" label="Service" placeholder="Select a service" className="sm:col-span-2" options={toOptions(services)} value={values.service} onChange={(service) => onChange({ service })} />
      <SelectField id="apt-payment" label="Payment" options={PAYMENT_OPTIONS} value={values.paymentStatus} hint={paymentHint(values.paymentStatus, config.settings.feeRupees)} onChange={(paymentStatus) => onChange({ paymentStatus })} />
      <Field label="Status" className="sm:col-span-2">
        <ChoiceChips
          options={APPOINTMENT_STATUSES}
          value={[values.status]}
          labelFor={(status) => APPOINTMENT_STATUS_LABELS[status as AppointmentStatus]}
          onChange={([status]) => onChange({ status: status as AppointmentStatus })}
        />
      </Field>
      <TextAreaField id="apt-notes" label="Notes (optional)" className="sm:col-span-2" rows={3} placeholder="Anything to remember for this consultation" value={values.notes ?? ""} onChange={(event) => onChange({ notes: event.target.value || undefined })} />
    </div>
  );
}
