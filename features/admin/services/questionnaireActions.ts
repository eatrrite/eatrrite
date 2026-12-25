"use server";

import { refresh } from "next/cache";
import type { AppointmentQuestionnaire } from "@/features/admin/types/appointments";
import { getQuestions } from "@/features/appointment/services/bookingConfig";
import { applyLeadToQuestionnaire, checkQuestionnaire } from "@/features/appointment/utils/questionnaire";
import { assertAdmin } from "@/features/auth/services/session";
import { db } from "@/services/database";
import type { QuestionnaireAnswers } from "@/types/questionnaire";
import { attempt, UserError, type ActionResult } from "@/utils/actionResult";
import { isUuid } from "@/utils/validate";

// One appointment's questionnaire, with its lead and the questions.
async function loadQuestionnaire(appointmentId: string): Promise<AppointmentQuestionnaire> {
  const questions = await getQuestions();
  const [row] = isUuid(appointmentId)
    ? await db()`
        select l.name, l.phone, l.age, l.gender, a.questionnaire
        from er_appointments a join er_leads l on l.id = a.lead_id where a.id = ${appointmentId}`
    : [];
  if (!row) throw new UserError("This appointment could not be found.");
  const person = { name: row.name, phone: row.phone, age: row.age ?? undefined, gender: row.gender ?? undefined };
  // Name, age and gender always follow the lead, who may have changed since.
  return { person, questions, answers: applyLeadToQuestionnaire(row.questionnaire, person) };
}

// The answers are health details, so they are read only when one appointment is opened.
export async function getQuestionnaireAction(appointmentId: string): Promise<ActionResult<{ questionnaire: AppointmentQuestionnaire }>> {
  return attempt(async () => {
    await assertAdmin();
    return { questionnaire: await loadQuestionnaire(appointmentId) };
  }, "Could not load the questionnaire.");
}

// Saves only a finished questionnaire: the lead's own link opens only while it is empty.
export async function saveAnswersAction(appointmentId: string, answers: QuestionnaireAnswers): Promise<ActionResult> {
  return attempt(async () => {
    await assertAdmin();
    const { person, questions } = await loadQuestionnaire(appointmentId);
    const { name, age, gender } = person;
    if (!age || !gender) throw new UserError("Add the lead's age and gender first.");
    const checked = checkQuestionnaire({ name, age, gender, answers }, questions);
    if (!checked.ok) throw new UserError(checked.error);
    await db()`update er_appointments set questionnaire = ${JSON.stringify(checked.data.answers)}::jsonb where id = ${appointmentId}`;
    refresh();
    return {};
  }, "Could not save the questionnaire.");
}
