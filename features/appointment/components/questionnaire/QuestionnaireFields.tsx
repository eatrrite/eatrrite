"use client";

import { PersonSummary, type Person } from "@/features/appointment/components/questionnaire/PersonSummary";
import { QuestionField } from "@/features/appointment/components/questionnaire/QuestionField";
import { adminQuestionnaireQuestions } from "@/features/appointment/utils/questionnaire";
import type { QuestionnaireAnswers, QuestionnaireQuestion } from "@/types/questionnaire";

type QuestionnaireFieldsProps = {
  person: Person;
  answers: QuestionnaireAnswers;
  onChange: (next: QuestionnaireAnswers) => void;
  questions: QuestionnaireQuestion[];
  /** Number of the first question. The customer's form asks name, age and gender before these. */
  firstNumber?: number;
};

// Every question but name, age and gender. Used by the customer's form and the admin's.
export function QuestionnaireFields({ person, answers, onChange, questions, firstNumber = 1 }: QuestionnaireFieldsProps) {
  return (
    <div className="space-y-5">
      <PersonSummary person={person} />
      {adminQuestionnaireQuestions(questions).map((question, index) => (
        <QuestionField key={question.key} question={question} number={firstNumber + index} answers={answers} onChange={onChange} />
      ))}
    </div>
  );
}
