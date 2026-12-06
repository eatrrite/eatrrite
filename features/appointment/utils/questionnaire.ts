import { isProfileQuestionKey } from "@/features/appointment/constants/profile-questions";
import type {
  QuestionnaireAnswerValue,
  QuestionnaireAnswers,
  QuestionnaireQuestion,
} from "@/features/appointment/types/questionnaire";
import type { Lead } from "@/types/lead";

// Questionnaire answers, used by the customer's form and the admin's. Name, age and gender
// are profile questions: they come from the lead, not from the questionnaire list.

// True when an answer holds nothing: an empty list, or blank text.
function isBlank(answer: QuestionnaireAnswerValue | undefined): boolean {
  if (Array.isArray(answer)) return answer.length === 0;
  return !String(answer ?? "").trim();
}

export function answerForKey(answers: QuestionnaireAnswers, key: string): QuestionnaireAnswerValue | undefined {
  return answers.find((item) => item.key === key)?.answer;
}

// A new list with this question's answer replaced. A blank answer removes it.
export function setAnswerForKey(answers: QuestionnaireAnswers, key: string, answer: QuestionnaireAnswerValue): QuestionnaireAnswers {
  const others = answers.filter((item) => item.key !== key);
  if (isBlank(answer)) return others;
  return [...others, { key, answer }];
}

/** Questions the admin must fill (name, age and gender come from the lead). `questions` is er_questions. */
export function adminQuestionnaireQuestions(questions: QuestionnaireQuestion[]): QuestionnaireQuestion[] {
  return questions.filter((question) => !isProfileQuestionKey(question.key));
}

// The lead's name, age and gender as answers.
function answersFromLead(lead: Lead): QuestionnaireAnswers {
  const answers: QuestionnaireAnswers = [{ key: "name", answer: lead.name }];
  if (lead.age) answers.push({ key: "age", answer: String(lead.age) });
  if (lead.gender) answers.push({ key: "gender", answer: lead.gender });
  return answers;
}

/**
 * Replaces name, age and gender on the questionnaire with the lead's values. A questionnaire
 * with no real answers stays empty, so saving an appointment never makes an untouched
 * questionnaire look filled in.
 */
export function applyLeadToQuestionnaire(answers: QuestionnaireAnswers, lead: Lead | undefined): QuestionnaireAnswers {
  if (!lead) return answers;
  let next = answers.filter((item) => !isProfileQuestionKey(item.key));
  if (next.length === 0) return [];
  for (const item of answersFromLead(lead)) {
    next = setAnswerForKey(next, item.key, item.answer);
  }
  return next;
}

/** How many required admin questions have no answer yet. */
export function unansweredRequiredCount(answers: QuestionnaireAnswers, questions: QuestionnaireQuestion[]): number {
  const required = adminQuestionnaireQuestions(questions).filter((question) => question.required);
  return required.filter((question) => isBlank(answerForKey(answers, question.key))).length;
}

/** True when the lead has a name, age and gender and every required question has an answer. */
export function isAdminQuestionnaireComplete(
  answers: QuestionnaireAnswers,
  lead: Lead | undefined,
  questions: QuestionnaireQuestion[],
): boolean {
  if (!lead?.name || !lead.age || !lead.gender) return false;
  return unansweredRequiredCount(answers, questions) === 0;
}
