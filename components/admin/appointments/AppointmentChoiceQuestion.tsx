"use client";

import type { ReactNode } from "react";
import { ChoiceChips } from "@/components/admin/forms/ChoiceChips";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { QuestionnaireQuestion } from "@/features/appointment/types/questionnaire";

type AppointmentChoiceQuestionProps = {
  question: QuestionnaireQuestion;
  label: ReactNode;
  /** The answer as one text (a single choice). */
  text: string;
  /** The answer as a list (several choices). */
  list: string[];
  onSet: (next: string | string[]) => void;
};

// Short radio lists read better as tap options; long ones stay in a dropdown.
const MAX_CHIP_OPTIONS = 3;

// One group's chips report only their own selection; keep the other groups' picks.
function mergeGroup(all: string[], groupOptions: string[], groupSelected: string[]): string[] {
  return [...all.filter((item) => !groupOptions.includes(item)), ...groupSelected];
}

// True when the question is answered by picking options: a radio or checkbox list, or grouped checkboxes.
export function isChoiceQuestion(question: QuestionnaireQuestion): boolean {
  if (question.type === "radio" || question.type === "checkbox") return Boolean(question.options);
  if (question.type === "checkbox-groups") return Boolean(question.groups);
  return false;
}

// A question answered by picking: chips, a dropdown, or chips in named groups.
export function AppointmentChoiceQuestion({ question, label, text, list, onSet }: AppointmentChoiceQuestionProps) {
  const options = question.options ?? [];

  if (question.type === "checkbox-groups") {
    return (
      <div className="space-y-3">
        <div className="space-y-1">
          {label}
          <p className="m-0 text-xs text-muted-foreground">Select all that apply.</p>
        </div>
        {Object.entries(question.groups ?? {}).map(([group, groupOptions]) => (
          <div key={group} className="space-y-1.5">
            <p className="m-0 text-xs font-semibold tracking-wide text-primary uppercase">{group}</p>
            <ChoiceChips multiple options={groupOptions} value={list} onChange={(next) => onSet(mergeGroup(list, groupOptions, next))} />
          </div>
        ))}
      </div>
    );
  }

  if (question.type === "checkbox") {
    return (
      <div className="space-y-2">
        {label}
        <p className="m-0 text-xs text-muted-foreground">Select all that apply.</p>
        <ChoiceChips multiple options={options} value={list} onChange={onSet} />
      </div>
    );
  }

  if (options.length <= MAX_CHIP_OPTIONS) {
    return (
      <div className="space-y-2">
        {label}
        <ChoiceChips options={options} value={list} onChange={([next]) => onSet(next)} />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {label}
      <Select
        value={text || null}
        onValueChange={(next) => {
          if (next) onSet(next);
        }}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select an answer">{text || "Select an answer"}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option} className="whitespace-normal">
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
