import type { Lead, LeadGender } from "@/types/lead";

export type QuestionnaireAnswerValue = string | string[];

/** One answered question on an appointment. */
type QuestionnaireAnswer = {
  key: string;
  answer: QuestionnaireAnswerValue;
};

/** Ordered list of answers for an appointment. */
export type QuestionnaireAnswers = QuestionnaireAnswer[];

export type QuestionnaireQuestionType =
  | "text"
  | "number"
  | "radio"
  | "checkbox"
  | "checkbox-groups"
  | "textarea";

export type QuestionnaireQuestion = {
  key: string;
  label: string;
  type: QuestionnaireQuestionType;
  required: boolean;
  min?: number;
  max?: number;
  options?: string[];
  groups?: Record<string, string[]>;
};

/** Name, age and gender: asked on the questionnaire, stored on the lead. */
export type QuestionnaireProfile = Pick<Lead, "name" | "age" | "gender">;

/** What the customer's questionnaire form sends. */
export type QuestionnaireInput = { name: string; age: number; gender: LeadGender; answers: QuestionnaireAnswers };
