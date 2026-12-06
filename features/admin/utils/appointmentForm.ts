import type { QuestionnaireQuestion } from "@/features/appointment/types/questionnaire";
import { applyLeadToQuestionnaire, isAdminQuestionnaireComplete } from "@/features/appointment/utils/questionnaire";
import type { Appointment, AppointmentInput } from "@/types/appointment";
import type { Lead } from "@/types/lead";

// The appointment form: its starting values and when it may be saved.

const EMPTY: AppointmentInput = {
  leadId: "",
  date: "",
  time: "",
  service: "",
  status: "upcoming",
  // An appointment added here usually holds a slot before the lead pays.
  paymentStatus: "due",
  questionnaire: [],
};

// The form's values for an existing appointment.
function inputFromAppointment(appointment: Appointment, leads: Lead[]): AppointmentInput {
  const lead = leads.find((item) => item.id === appointment.leadId);
  return {
    leadId: appointment.leadId,
    date: appointment.date,
    time: appointment.time,
    service: appointment.service,
    status: appointment.status,
    notes: appointment.notes,
    meetLink: appointment.meetLink,
    paymentStatus: appointment.paymentStatus,
    questionnaire: applyLeadToQuestionnaire(appointment.questionnaire, lead),
  };
}

/** The form's starting values: the appointment being edited, or an empty one with `defaults`. */
export function appointmentToInput(
  appointment: Appointment | null | undefined,
  leads: Lead[],
  defaults?: Partial<AppointmentInput>,
): AppointmentInput {
  if (appointment) return inputFromAppointment(appointment, leads);
  const leadId = defaults?.leadId ?? leads[0]?.id ?? "";
  const lead = leads.find((item) => item.id === leadId);
  return {
    ...EMPTY,
    leadId,
    ...defaults,
    questionnaire: applyLeadToQuestionnaire(defaults?.questionnaire ?? [], lead),
  };
}

export function hasAppointmentBasics(input: AppointmentInput): boolean {
  return Boolean(input.leadId && input.date && input.time && input.service.trim() && input.status);
}

/**
 * A new appointment saves once the booking details are in. The questionnaire is optional (the
 * lead fills it from the link, which also creates the Meet link); a finished one needs the Meet
 * link too, since nothing else would make it.
 */
export function canSaveAppointment(input: AppointmentInput, lead: Lead | undefined, questions: QuestionnaireQuestion[]): boolean {
  if (!hasAppointmentBasics(input)) return false;
  if (input.meetLink?.trim()) return true;
  return !isAdminQuestionnaireComplete(input.questionnaire, lead, questions);
}

/** Names of the booking fields still empty, for the "what's missing" hint. */
export function missingBasics(input: AppointmentInput): string[] {
  const missing: string[] = [];
  if (!input.leadId) missing.push("lead");
  if (!input.date) missing.push("date");
  if (!input.time) missing.push("time");
  if (!input.service.trim()) missing.push("service");
  return missing;
}

export type AppointmentFormProgress = {
  isEdit: boolean;
  step: number;
  lastStep: number;
  basicsDone: boolean;
  questionnaireDone: boolean;
  canSave: boolean;
  slotError: string | null;
  missing: string[];
  unanswered: number;
};

/**
 * The line beside the form's buttons: what is missing, instead of a greyed-out button with no
 * reason. Editing needs only the booking details; creating says what the current step lacks.
 */
export function appointmentFormHint(progress: AppointmentFormProgress): string | null {
  const bookingHint = progress.slotError ?? `Still needed: ${progress.missing.join(", ")}`;
  if (progress.isEdit) return progress.basicsDone ? null : bookingHint;
  if (progress.step === 0 && !progress.basicsDone) return bookingHint;
  if (progress.step === 1 && !progress.questionnaireDone) {
    const questions = progress.unanswered === 1 ? "question" : "questions";
    return `${progress.unanswered} required ${questions} left. Unfinished answers are not saved.`;
  }
  if (progress.step === progress.lastStep && !progress.canSave) return "Generate the Meet link to finish";
  return null;
}
