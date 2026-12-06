"use client";

import { useState } from "react";
import { AppointmentBasicsFields } from "@/components/admin/appointments/AppointmentBasicsFields";
import { AppointmentFormFooter } from "@/components/admin/appointments/AppointmentFormFooter";
import { AppointmentFormHeader } from "@/components/admin/appointments/AppointmentFormHeader";
import { AppointmentMeetStep } from "@/components/admin/appointments/AppointmentMeetStep";
import { AppointmentQuestionnaireFields } from "@/components/admin/appointments/AppointmentQuestionnaireFields";
import { APPOINTMENT_FORM_STEPS } from "@/features/admin/constants/appointments";
import { useAdminStore } from "@/features/admin/stores/useAdminStore";
import { appointmentFormHint, appointmentToInput, canSaveAppointment, hasAppointmentBasics, missingBasics } from "@/features/admin/utils/appointmentForm";
import { adminSlotError } from "@/features/appointment/utils/appointmentSlots";
import { applyLeadToQuestionnaire, isAdminQuestionnaireComplete, unansweredRequiredCount } from "@/features/appointment/utils/questionnaire";
import type { Appointment, AppointmentInput } from "@/types/appointment";
import type { Lead } from "@/types/lead";

const LAST = APPOINTMENT_FORM_STEPS.length - 1;

export type AppointmentFormBodyProps = {
  appointment?: Appointment | null;
  defaults?: Partial<AppointmentInput>;
  leads: Lead[];
  onClose: () => void;
  /** Resolves true once saved; the dialog stays open otherwise. */
  onSave: (input: AppointmentInput) => Promise<boolean>;
};

export function AppointmentFormBody({ appointment, defaults, leads, onClose, onSave }: AppointmentFormBodyProps) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [value, setValue] = useState(() => {
    const input = appointmentToInput(appointment, leads, defaults);
    const lead = leads.find((item) => item.id === input.leadId);
    return { ...input, questionnaire: applyLeadToQuestionnaire(input.questionnaire, lead) };
  });

  const days = useAdminStore((s) => s.days);
  const appointments = useAdminStore((s) => s.appointments);
  const slotsFor = useAdminStore((s) => s.slotsFor);
  const settings = useAdminStore((s) => s.settings);
  const questions = useAdminStore((s) => s.questions);

  const lead = leads.find((item) => item.id === value.leadId);
  const slotError = value.date && value.time ? adminSlotError(value, days, appointments, settings, appointment) : null;
  // Editing an appointment: the steps above are free tabs, and Save needs only the booking details.
  // A website booking may still have no questionnaire or Meet link, and the admin must still be
  // able to change its status. Creating one keeps all three steps.
  // The questionnaire is optional: the lead usually fills it from the link in the appointment
  // details (see canSaveAppointment).
  const isEdit = Boolean(appointment);
  const basicsDone = hasAppointmentBasics(value) && !slotError;
  const questionnaireDone = isAdminQuestionnaireComplete(value.questionnaire, lead, questions);
  const canSave = isEdit ? basicsDone : canSaveAppointment(value, lead, questions) && !slotError;
  // An edit may keep its saved time even if the schedule has since changed.
  const keepsSavedTime = (date: string, time: string) => appointment?.date === date && appointment.time === time;
  const timeOptions = slotsFor(value.date, appointment?.id);
  const visibleTimes = value.time && keepsSavedTime(value.date, value.time) && !timeOptions.includes(value.time) ? [...timeOptions, value.time].sort() : timeOptions;
  const canGoNext = step === 0 ? basicsDone : step === 1;
  // Say what is missing instead of leaving "Continue" greyed out without a reason.
  const missing = missingBasics(value);
  const unanswered = unansweredRequiredCount(value.questionnaire, questions);
  const hint = appointmentFormHint({ isEdit, step, lastStep: LAST, basicsDone, questionnaireDone, canSave, slotError, missing, unanswered });

  function selectLead(leadId: string) {
    const nextLead = leads.find((item) => item.id === leadId);
    setValue({ ...value, leadId, meetLink: undefined, questionnaire: applyLeadToQuestionnaire(value.questionnaire, nextLead) });
  }

  // A new day has its own working hours, so a time that no longer fits is cleared.
  function changeDate(date: string) {
    const times = slotsFor(date, appointment?.id);
    const stillValid = times.includes(value.time) || keepsSavedTime(date, value.time);
    setValue({ ...value, date, time: stillValid ? value.time : "" });
  }

  // Waits for the database: the dialog closes only when the appointment is saved.
  async function save() {
    if (!canSave || saving) return;
    setSaving(true);
    // Unfinished answers are dropped: the questionnaire link only opens for an empty one, and the
    // lead then fills it in full.
    const questionnaire = questionnaireDone ? applyLeadToQuestionnaire(value.questionnaire, lead) : [];
    const saved = await onSave({ ...value, questionnaire });
    setSaving(false);
    if (saved) onClose();
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        // Creating: Enter moves forward until the last step, where it saves. Editing: Enter saves.
        if (!isEdit && step < LAST) {
          if (canGoNext) setStep(step + 1);
          return;
        }
        save();
      }}
    >
      {/* A step opens once the booking step is complete; the questionnaire never blocks. */}
      <AppointmentFormHeader isEdit={isEdit} step={step} stepDone={[basicsDone, questionnaireDone, canSave]} canOpen={(index) => isEdit || index === 0 || basicsDone} onOpen={setStep} />

      {step === 0 ? <AppointmentBasicsFields value={value} leads={leads} onChange={setValue} onLeadChange={selectLead} onDateChange={changeDate} timeOptions={visibleTimes} slotError={slotError} /> : null}
      {step === 1 ? <AppointmentQuestionnaireFields lead={lead} questions={questions} value={value.questionnaire} onChange={(questionnaire) => setValue({ ...value, questionnaire: applyLeadToQuestionnaire(questionnaire, lead) })} /> : null}
      {step === 2 ? <AppointmentMeetStep value={value} lead={lead} onChange={setValue} questions={questions} appointmentId={appointment?.id} /> : null}

      <AppointmentFormFooter hint={hint} isEdit={isEdit} showBack={!isEdit && step > 0} showContinue={!isEdit && step < LAST} canGoNext={canGoNext} canSave={canSave} saving={saving} onBack={() => setStep(step - 1)} onNext={() => setStep(step + 1)} onCancel={onClose} />
    </form>
  );
}
