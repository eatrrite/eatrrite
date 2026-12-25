import { expect, test } from "bun:test";
import { ageLimits, setAnswerForKey, unansweredRequiredCount } from "@/utils/appointment/questionnaire";
import { QUESTIONNAIRE_QUESTIONS as QUESTIONS } from "@/../test/questionnaireQuestions";

test("counts the required questions left, without name, age and gender", () => {
  const required = QUESTIONS.filter(({ key, required }) => required && !["name", "age", "gender"].includes(key));
  const answers = required.map(({ key }) => ({ key, answer: "x" }));
  expect(unansweredRequiredCount([], QUESTIONS)).toBe(required.length);
  expect(unansweredRequiredCount(answers, QUESTIONS)).toBe(0);
  expect(unansweredRequiredCount(answers.slice(1), QUESTIONS)).toBe(1);
});

test("a new answer replaces the old one, and a blank one removes it", () => {
  const answers = [{ key: "goal", answer: "Sleep" }];
  expect(setAnswerForKey(answers, "goal", "Energy")).toEqual([{ key: "goal", answer: "Energy" }]);
  expect(setAnswerForKey(answers, "goal", " ")).toEqual([]);
});

test("an age question without limits (null from the API) falls back to 1 to 120", () => {
  expect(ageLimits([{ key: "age", min: null, max: null }])).toEqual({ min: 1, max: 120 });
  expect(ageLimits([{ key: "age", min: 18, max: 90 }])).toEqual({ min: 18, max: 90 });
});
