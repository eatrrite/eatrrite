import { isProfileQuestionKey } from "@/features/appointment/constants/profile-questions";
import type {
  QuestionnaireAnswerValue,
  QuestionnaireAnswers,
  QuestionnaireInput,
  QuestionnaireProfile,
  QuestionnaireQuestion,
} from "@/features/appointment/types/questionnaire";
import type { LeadGender } from "@/types/lead";
import { cleanText, type Checked } from "@/utils/validate";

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
function answersFromLead(lead: QuestionnaireProfile): QuestionnaireAnswers {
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
export function applyLeadToQuestionnaire(answers: QuestionnaireAnswers, lead: QuestionnaireProfile | undefined): QuestionnaireAnswers {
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
  lead: QuestionnaireProfile | undefined,
  questions: QuestionnaireQuestion[],
): boolean {
  if (!lead?.name || !lead.age || !lead.gender) return false;
  return unansweredRequiredCount(answers, questions) === 0;
}

/** The youngest and oldest age the questionnaire accepts, from the "age" question. */
export function ageLimits(questions: QuestionnaireQuestion[]): { min: number; max: number } {
  const question = questions.find((item) => item.key === "age");
  return { min: question?.min ?? 1, max: question?.max ?? 120 };
}

export function isGender(value: unknown): value is LeadGender {
  return value === "Female" || value === "Male";
}

function isAnswer(item: unknown): boolean {
  if (typeof item !== "object" || item === null) return false;
  const { key, answer } = item as { key?: unknown; answer?: unknown };
  if (typeof key !== "string") return false;
  return typeof answer === "string" || (Array.isArray(answer) && answer.every((option) => typeof option === "string"));
}

export function isAnswerList(value: unknown): value is QuestionnaireAnswers {
  return Array.isArray(value) && value.every(isAnswer);
}

// Checks what the customer's form sent. The answers come back with name, age and gender included,
// and without keys the questionnaire does not have.
export function checkQuestionnaire(input: QuestionnaireInput, questions: QuestionnaireQuestion[]): Checked<QuestionnaireInput> {
  const { age, gender } = input;
  const name = cleanText(input.name);
  const { min, max } = ageLimits(questions);
  if (name.length < 2 || name.length > 80) return { ok: false, error: "Please enter your full name." };
  if (!Number.isInteger(age) || age < min || age > max) return { ok: false, error: `Please enter an age between ${min} and ${max}.` };
  if (!isGender(gender)) return { ok: false, error: "Please choose a gender." };
  if (!isAnswerList(input.answers)) return { ok: false, error: "Please answer every required question." };

  const profile = { name, age, gender };
  const known = input.answers.filter((item) => questions.some((question) => question.key === item.key));
  const answers = applyLeadToQuestionnaire(known, profile);
  if (!isAdminQuestionnaireComplete(answers, profile, questions)) return { ok: false, error: "Please answer every required question." };
  return { ok: true, data: { ...profile, answers } };
}
