"use client";

import { AppointmentLeadSummary } from "@/components/admin/appointments/AppointmentLeadSummary";
import { AppointmentQuestionField } from "@/components/admin/appointments/AppointmentQuestionField";
import type { Lead } from "@/types/lead";
import type { QuestionnaireAnswers, QuestionnaireQuestion } from "@/features/appointment/types/questionnaire";
import { adminQuestionnaireQuestions } from "@/features/appointment/utils/questionnaire";

type AppointmentQuestionnaireFieldsProps = {
  lead: Lead | undefined;
  value: QuestionnaireAnswers;
  onChange: (next: QuestionnaireAnswers) => void;
  /** The questionnaire, from er_questions. */
  questions: QuestionnaireQuestion[];
  /** Number of the first question. The public form numbers its own questions before these. */
  firstNumber?: number;
};

export function AppointmentQuestionnaireFields({
  lead,
  value,
  onChange,
  questions,
  firstNumber = 1,
}: AppointmentQuestionnaireFieldsProps) {
  return (
    <div className="space-y-5">
      <AppointmentLeadSummary lead={lead} />

      {adminQuestionnaireQuestions(questions).map((question, index) => (
        <AppointmentQuestionField
          key={question.key}
          question={question}
          number={firstNumber + index}
          answers={value}
          onChange={onChange}
        />
      ))}
    </div>
  );
}
