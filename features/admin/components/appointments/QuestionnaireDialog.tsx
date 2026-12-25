"use client";

import { useState } from "react";
import { FormDialog } from "@/features/admin/components/FormDialog";
import { QuestionnaireFields } from "@/features/appointment/components/questionnaire/QuestionnaireFields";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { saveAnswersAction } from "@/features/admin/services/questionnaireActions";
import type { AppointmentQuestionnaire } from "@/features/admin/types/appointments";
import { unansweredRequiredCount } from "@/features/appointment/utils/questionnaire";
import { plural } from "@/utils/plural";

type QuestionnaireDialogProps = {
  appointmentId: string;
  questionnaire: AppointmentQuestionnaire;
  onClose: () => void;
};

// What still stops the questionnaire from being saved, or null.
function missingText(hasProfile: boolean, unanswered: number): string | null {
  if (!hasProfile) return "Add the lead's age and gender on the Leads page first.";
  if (unanswered > 0) return `${plural(unanswered, "required question")} left.`;
  return null;
}

// Fill in or change the questionnaire for the lead. It saves only when every required question is
// answered, because the lead's own link works only while the questionnaire is empty.
export function QuestionnaireDialog({ appointmentId, questionnaire, onClose }: QuestionnaireDialogProps) {
  const { person, questions } = questionnaire;
  const [answers, setAnswers] = useState(questionnaire.answers);
  const { saving, save } = useAdminSave();
  const missing = missingText(Boolean(person.age && person.gender), unansweredRequiredCount(answers, questions));

  async function submit() {
    const saved = await save(() => saveAnswersAction(appointmentId, answers), { done: "Questionnaire saved", failed: "Questionnaire not saved" });
    if (saved) onClose();
  }

  return (
    <FormDialog title="Health questionnaire" description="Answer on the lead's behalf." submitLabel="Save answers" saving={saving} canSave={!missing} onSubmit={submit} onClose={onClose} className="sm:max-w-2xl">
      <QuestionnaireFields person={person} questions={questions} answers={answers} onChange={setAnswers} />
      {missing ? <p aria-live="polite" className="m-0 text-xs text-muted-foreground">{missing}</p> : null}
    </FormDialog>
  );
}
