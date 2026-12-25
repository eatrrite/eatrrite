import { isProfileQuestionKey } from "@/constants/appointment/profile-questions";

// Questionnaire answers, used by the customer's form and the admin's. Name, age and gender
// are profile questions: they come from the lead, not from the questionnaire list.

// True when an answer holds nothing: an empty list, or blank text.
function isBlank(answer) {
  if (Array.isArray(answer)) return answer.length === 0;
  return !String(answer ?? "").trim();
}

export function answerForKey(answers, key) {
  return answers.find((item) => item.key === key)?.answer;
}

// A new list with this question's answer replaced. A blank answer removes it.
export function setAnswerForKey(answers, key, answer) {
  const others = answers.filter((item) => item.key !== key);
  if (isBlank(answer)) return others;
  return [...others, { key, answer }];
}

/** Questions the admin must fill (name, age and gender come from the lead). */
export function adminQuestionnaireQuestions(questions) {
  return questions.filter((question) => !isProfileQuestionKey(question.key));
}

/** How many required admin questions have no answer yet. */
export function unansweredRequiredCount(answers, questions) {
  const required = adminQuestionnaireQuestions(questions).filter((question) => question.required);
  return required.filter((question) => isBlank(answerForKey(answers, question.key))).length;
}

/** The youngest and oldest age the questionnaire accepts, from the "age" question. */
export function ageLimits(questions) {
  const question = questions.find((item) => item.key === "age");
  return { min: question?.min ?? 1, max: question?.max ?? 120 };
}
