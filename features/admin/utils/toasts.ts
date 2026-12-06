import { APPOINTMENT_STATUS_LABELS } from "@/features/admin/constants/appointments";
import type { ShowToastInput } from "@/hooks/useShowToast";
import type { Appointment, AppointmentInput } from "@/types/appointment";
import type { Lead, LeadInput } from "@/types/lead";

// The words of the admin's toasts: what a save changed, and which filter is on.

type FieldChange = { label: string; to: string };

// "Asha's phone was changed to …, age to 34." One sentence, whatever changed.
function changesSentence(subject: string, changes: FieldChange[]): string {
  if (changes.length === 0) return `${subject}'s record was saved.`;
  const [first, ...rest] = changes;
  const head = `${subject}'s ${first.label} was changed to ${first.to}`;
  if (rest.length === 0) return `${head}.`;
  return `${head}, ${rest.map((change) => `${change.label} to ${change.to}`).join(", ")}.`;
}

// The fields whose value differs, in the order given.
function changedFields(fields: [label: string, before: string, after: string][]): FieldChange[] {
  return fields.filter(([, before, after]) => before !== after).map(([label, , after]) => ({ label, to: after }));
}

function newLeadDescription(input: LeadInput): string {
  const age = `${input.age ?? "age not set"}${input.age ? " years" : ""}`;
  const profession = input.profession ? `, ${input.profession}` : "";
  return `${input.name} (${age}${profession}) was added to the lead list.`;
}

export function leadSaveToast(editing: Lead | null, input: LeadInput): ShowToastInput {
  if (!editing) return { title: "Lead added", description: newLeadDescription(input), type: "success" };
  const changes = changedFields([
    ["name", editing.name, input.name],
    ["phone", editing.phone, input.phone],
    ["age", String(editing.age ?? "not set"), String(input.age ?? "not set")],
    ["gender", editing.gender ?? "not set", input.gender ?? "not set"],
    ["profession", editing.profession ?? "", input.profession ?? ""],
    ["email", editing.email ?? "", input.email ?? ""],
    ["address", editing.address ?? "", input.address ?? ""],
  ]);
  return { title: "Lead updated", description: changesSentence(editing.name, changes), type: "success" };
}

export function appointmentSaveToast(
  editing: Appointment | null,
  input: AppointmentInput,
  previousLeadName: string,
  nextLeadName: string,
): ShowToastInput {
  if (!editing) {
    const description = `Consultation for ${nextLeadName} on ${input.date} at ${input.time} was scheduled.`;
    return { title: "Appointment added", description, type: "success" };
  }
  const changes = changedFields([
    ["lead", previousLeadName, nextLeadName],
    ["date", editing.date, input.date],
    ["time", editing.time, input.time],
    ["service", editing.service, input.service],
    ["status", APPOINTMENT_STATUS_LABELS[editing.status], APPOINTMENT_STATUS_LABELS[input.status]],
    ["notes", editing.notes ?? "", input.notes ?? ""],
    ["Meet link", editing.meetLink ?? "", input.meetLink ?? ""],
    ["questionnaire answers", String(editing.questionnaire.length), String(input.questionnaire.length)],
  ]);
  return { title: "Appointment updated", description: changesSentence(previousLeadName, changes), type: "success" };
}

/** Success toast for a discrete filter change: "Showing this month." */
export function filterAppliedToast(title: string, label: string): ShowToastInput {
  return { title, description: `Showing ${label.toLowerCase()}.`, type: "success" };
}
