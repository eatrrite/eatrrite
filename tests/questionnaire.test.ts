import { expect, test } from "bun:test";
import { applyLeadToQuestionnaire, checkQuestionnaire, unansweredRequiredCount } from "@/features/appointment/utils/questionnaire";
import type { QuestionnaireAnswerValue, QuestionnaireQuestion } from "@/types/questionnaire";
import { QUESTIONNAIRE_QUESTIONS as QUESTIONS } from "./questionnaireQuestions";

const PROFILE = { name: "Asha Rao", age: 34, gender: "Female" as const };

function sampleAnswer({ type, options = [], groups = {} }: QuestionnaireQuestion): QuestionnaireAnswerValue {
  if (type === "checkbox-groups") return [Object.values(groups)[0][0]];
  if (type === "checkbox") return [options[0]];
  return options[0] ?? "x";
}

const ANSWERS = QUESTIONS.filter(({ key }) => !["name", "age", "gender"].includes(key)).map((question) => ({ key: question.key, answer: sampleAnswer(question) }));

test("complete answers pass and carry the name, age and gender", () => {
  const checked = checkQuestionnaire({ ...PROFILE, answers: ANSWERS }, QUESTIONS);
  if (!checked.ok) throw new Error(checked.error);
  const keys = checked.data.answers.map((item) => item.key);
  for (const key of ["name", "age", "gender", "primary_goal"]) expect(keys).toContain(key);
});

test("a missing answer or a wrong age is refused, and unknown keys are dropped", () => {
  expect(unansweredRequiredCount(ANSWERS.slice(1), QUESTIONS)).toBe(1);
  expect(checkQuestionnaire({ ...PROFILE, answers: ANSWERS.slice(1) }, QUESTIONS).ok).toBe(false);
  expect(checkQuestionnaire({ ...PROFILE, age: 5, answers: ANSWERS }, QUESTIONS).ok).toBe(false);
  const checked = checkQuestionnaire({ ...PROFILE, answers: [...ANSWERS, { key: "unknown", answer: "x" }] }, QUESTIONS);
  expect(checked.ok && checked.data.answers.some((item) => item.key === "unknown")).toBe(false);
});

test("an untouched questionnaire stays empty", () => {
  expect(applyLeadToQuestionnaire([], PROFILE)).toEqual([]);
});
