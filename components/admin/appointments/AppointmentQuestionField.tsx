"use client";

import { AppointmentChoiceQuestion, isChoiceQuestion } from "@/components/admin/appointments/AppointmentChoiceQuestion";
import { QuestionLabel } from "@/components/admin/forms/QuestionLabel";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { QuestionnaireAnswerValue, QuestionnaireAnswers, QuestionnaireQuestion } from "@/features/appointment/types/questionnaire";
import { answerForKey, setAnswerForKey } from "@/features/appointment/utils/questionnaire";

type AppointmentQuestionFieldProps = {
  question: QuestionnaireQuestion;
  number: number;
  answers: QuestionnaireAnswers;
  onChange: (next: QuestionnaireAnswers) => void;
};

// The answer as a list: a list stays a list, one picked option becomes a list of one.
function answerList(answer: QuestionnaireAnswerValue | undefined): string[] {
  if (Array.isArray(answer)) return answer;
  if (typeof answer === "string" && answer) return [answer];
  return [];
}

// One numbered question: picked options, a number, long text or short text.
export function AppointmentQuestionField({ question, number, answers, onChange }: AppointmentQuestionFieldProps) {
  const id = `q-${question.key}`;
  const answer = answerForKey(answers, question.key);
  const text = typeof answer === "string" ? answer : "";
  const set = (next: QuestionnaireAnswerValue) => onChange(setAnswerForKey(answers, question.key, next));

  if (isChoiceQuestion(question)) {
    const label = <QuestionLabel number={number} text={question.label} required={question.required} />;
    return <AppointmentChoiceQuestion question={question} label={label} text={text} list={answerList(answer)} onSet={set} />;
  }

  const label = <QuestionLabel number={number} text={question.label} required={question.required} htmlFor={id} />;

  if (question.type === "number") {
    return (
      <div className="space-y-2">
        {label}
        <Input id={id} type="number" min={question.min} max={question.max} value={text} onChange={(e) => set(e.target.value)} />
      </div>
    );
  }

  if (question.type === "textarea") {
    return (
      <div className="space-y-2">
        {label}
        <Textarea id={id} rows={3} value={text} onChange={(e) => set(e.target.value)} />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {label}
      <Input id={id} value={text} onChange={(e) => set(e.target.value)} />
    </div>
  );
}
