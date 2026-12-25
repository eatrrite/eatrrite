"use client";

import { useState } from "react";
import { ConsentCheckbox } from "@/components/shared/ConsentCheckbox";
import { SelectField } from "@/components/shared/form/SelectField";
import { SubmitButton } from "@/components/shared/form/SubmitButton";
import { TextField } from "@/components/shared/form/TextField";
import { validateBooking } from "@/features/appointment/utils/validateBooking";
import { useBooking } from "@/features/appointment/hooks/useBooking";
import { showToast } from "@/utils/showToast";
import { toOptions } from "@/utils/toOptions";
import type { BookingSlot } from "@/features/appointment/types/booking";
import { SlotDialog } from "./SlotDialog";
import { SlotTrigger } from "./SlotTrigger";

const EMPTY = { service: "", name: "", email: "", phone: "" };

type BookingFormProps = {
  feeRupees: number;
  meetingMinutes: number;
  /** Working hours as a sentence, from er_schedule_slots. */
  hours: string;
  /** From er_services. */
  services: string[];
};

// The details are checked here, then useBooking runs the payment.
export function BookingForm({ feeRupees, meetingMinutes, hours, services }: BookingFormProps) {
  const { book, busy, error } = useBooking();
  const [fields, setFields] = useState(EMPTY);
  const [slot, setSlot] = useState<BookingSlot | null>(null);
  const [slotOpen, setSlotOpen] = useState(false);
  // The calendar reads today's date, so it first renders on click, not during prerender.
  const [calendarUsed, setCalendarUsed] = useState(false);
  // Consent is never pre-ticked (brief §5.1, DPDP).
  const [consent, setConsent] = useState(false);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!consent) {
      showToast("error", "Please tick the consent box", { description: "We need your consent to use your details for this booking." });
      return;
    }
    const checked = validateBooking({ ...fields, ...slot }, services);
    if (!checked.ok) {
      showToast("error", "Please check your details", { description: checked.error });
      return;
    }
    book(checked.data);
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      {error ? <p role="alert" className="m-0 rounded-lg bg-alert-bg px-4 py-3 text-sm text-alert-text">{error}</p> : null}
      <SelectField id="booking-service" label="Service" options={toOptions(services)} value={fields.service} onChange={(service) => setFields({ ...fields, service })} placeholder="Select a service" />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField id="booking-name" label="Full name" autoComplete="name" maxLength={80} placeholder="Your name" value={fields.name} onChange={(event) => setFields({ ...fields, name: event.target.value })} />
        <TextField id="booking-email" label="Email address" type="email" autoComplete="email" maxLength={120} placeholder="you@example.com" value={fields.email} onChange={(event) => setFields({ ...fields, email: event.target.value })} />
      </div>
      <TextField id="booking-mobile" label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel" maxLength={13} placeholder="10-digit number" value={fields.phone} onChange={(event) => setFields({ ...fields, phone: event.target.value })} />
      <SlotTrigger slot={slot} onOpen={() => { setCalendarUsed(true); setSlotOpen(true); }} />
      <p className="m-0 text-sm leading-relaxed text-muted-foreground">
        A ₹{feeRupees} confirmation fee holds your {meetingMinutes}-minute consultation. Hours (IST): {hours}.
      </p>
      <ConsentCheckbox id="booking-consent" checked={consent} onChange={setConsent} />
      <SubmitButton size="xl" className="w-full sm:w-auto" pending={busy} pendingLabel="Processing…">
        Pay ₹{feeRupees} and book
      </SubmitButton>
      <p className="m-0 text-sm leading-relaxed text-text">After payment you&apos;ll get a short questionnaire. Your Google Meet link follows on WhatsApp and email.</p>
      {calendarUsed ? <SlotDialog open={slotOpen} onOpenChange={setSlotOpen} onConfirm={setSlot} /> : null}
    </form>
  );
}
