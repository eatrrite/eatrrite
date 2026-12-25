import type { AppointmentQuestionnaire } from "@/features/admin/types/appointments";
import { answerForKey } from "@/features/appointment/utils/questionnaire";

// The lead's answers, numbered in question order. Questions without an answer are left out.
export function QuestionnaireAnswersList({ questionnaire }: { questionnaire: AppointmentQuestionnaire }) {
  const { questions, answers } = questionnaire;
  const items = questions.map((question) => ({
    key: question.key,
    label: question.label,
    answer: [answerForKey(answers, question.key) ?? ""].flat().join(", "),
  }));
  const answered = items.filter((item) => item.answer);

  return (
    <ol className="divide-y divide-border/70">
      {answered.map((item, index) => (
        <li key={item.key} className="flex gap-3 py-3 first:pt-1 last:pb-0">
          <span aria-hidden className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary tabular-nums">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs leading-snug font-semibold text-primary">{item.label}</p>
            <p className="text-sm leading-snug text-foreground">{item.answer}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
