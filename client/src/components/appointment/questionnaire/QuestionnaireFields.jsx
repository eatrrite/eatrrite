"use client";

import { PersonSummary } from "@/components/appointment/questionnaire/PersonSummary";
import { QuestionField } from "@/components/appointment/questionnaire/QuestionField";
import { adminQuestionnaireQuestions } from "@/utils/appointment/questionnaire";

// Every question but name, age and gender. Used by the customer's form and the admin's.
export function QuestionnaireFields({ person, answers, onChange, questions, firstNumber = 1 }) {
  return (
    <div className="space-y-5">
      <PersonSummary person={person} />
      {adminQuestionnaireQuestions(questions).map((question, index) => (
        <QuestionField key={question.key} question={question} number={firstNumber + index} answers={answers} onChange={onChange} />
      ))}
    </div>
  );
}
