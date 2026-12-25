"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormDialog } from "@/components/admin/FormDialog";
import { QuestionnaireFields } from "@/components/appointment/questionnaire/QuestionnaireFields";
import { updateQuestionnaire } from "@/services/admin/appointmentsService";
import { unansweredRequiredCount } from "@/utils/appointment/questionnaire";
import { plural } from "@/utils/shared/plural";
import { showToast } from "@/utils/shared/showToast";

// What still stops the questionnaire from being saved, or null.
function missingText(hasProfile, unanswered) {
  if (!hasProfile) return "Add the lead's age and gender on the Leads page first.";
  if (unanswered > 0) return `${plural(unanswered, "required question")} left.`;
  return null;
}

// Fill in or change the questionnaire for the lead. It saves only when every required question is
// answered, because the lead's own link works only while the questionnaire is empty.
export function QuestionnaireDialog({ appointmentId, questionnaire, onClose }) {
  const { person, questions } = questionnaire;
  const [answers, setAnswers] = useState(questionnaire.answers);
  const queryClient = useQueryClient();
  const missing = missingText(Boolean(person.age && person.gender), unansweredRequiredCount(answers, questions));

  const saveAnswers = useMutation({
    mutationFn: () => updateQuestionnaire(appointmentId, answers),
    onMutate: () => showToast("pending", "Saving…"),
    onSuccess: async (_data, _values, toastId) => {
      await queryClient.invalidateQueries();
      showToast("success", "Questionnaire saved", { id: toastId });
      onClose();
    },
    onError: (error, _values, toastId) => showToast("error", "Questionnaire not saved", { id: toastId, description: error.message }),
  });

  return (
    <FormDialog title="Health questionnaire" description="Answer on the lead's behalf." submitLabel="Save answers" saving={saveAnswers.isPending} canSave={!missing} onSubmit={() => saveAnswers.mutate()} onClose={onClose} className="sm:max-w-2xl">
      <QuestionnaireFields person={person} questions={questions} answers={answers} onChange={setAnswers} />
      {missing ? <p aria-live="polite" className="m-0 text-xs text-muted-foreground">{missing}</p> : null}
    </FormDialog>
  );
}
