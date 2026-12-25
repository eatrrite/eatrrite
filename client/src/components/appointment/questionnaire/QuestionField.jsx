"use client";

import { ChoiceQuestion, isChoiceQuestion } from "@/components/appointment/questionnaire/ChoiceQuestion";
import { QuestionLabel } from "@/components/appointment/questionnaire/QuestionLabel";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { answerForKey, setAnswerForKey } from "@/utils/appointment/questionnaire";

// The answer as a list: a list stays a list, one picked option becomes a list of one.
function answerList(answer) {
  if (Array.isArray(answer)) return answer;
  if (typeof answer === "string" && answer) return [answer];
  return [];
}

// One numbered question: picked options, a number, long text or short text.
export function QuestionField({ question, number, answers, onChange }) {
  const id = `q-${question.key}`;
  const answer = answerForKey(answers, question.key);
  const text = typeof answer === "string" ? answer : "";
  const set = (next) => onChange(setAnswerForKey(answers, question.key, next));

  if (isChoiceQuestion(question)) {
    const label = <QuestionLabel number={number} text={question.label} required={question.required} />;
    return <ChoiceQuestion question={question} label={label} text={text} list={answerList(answer)} onSet={set} />;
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
