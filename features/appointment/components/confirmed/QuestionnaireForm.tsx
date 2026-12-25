"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { QuestionnaireFields } from "@/features/appointment/components/questionnaire/QuestionnaireFields";
import { ChoiceChips } from "@/components/shared/form/ChoiceChips";
import { QuestionLabel } from "@/features/appointment/components/questionnaire/QuestionLabel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QUESTIONNAIRE_INTRO } from "@/features/appointment/constants/questionnaireIntro";
import { submitQuestionnaireAction } from "@/features/appointment/services/bookingActions";
import type { ConfirmedBooking } from "@/features/appointment/services/questionnaireDb";
import type { QuestionnaireAnswers, QuestionnaireQuestion } from "@/types/questionnaire";
import { showProgressToast } from "@/utils/showProgressToast";
import { showToast } from "@/utils/showToast";
import type { LeadGender } from "@/types/lead";
import { ageLimits, unansweredRequiredCount } from "@/features/appointment/utils/questionnaire";

const GENDERS: LeadGender[] = ["Female", "Male"];
// Name, age and gender come first, then the questions the admin form shows in step 2.
const PROFILE_QUESTIONS = 3;

// The questionnaire the customer fills in after paying. Same questions as the admin's step 2
// (er_questions), plus name, age and gender. The name starts as what they typed when booking.
// Submitting saves the answers on the appointment; the page then refreshes and shows the Meet link.
export function QuestionnaireForm({ booking, questions }: { booking: ConfirmedBooking; questions: QuestionnaireQuestion[] }) {
  const router = useRouter();
  const [name, setName] = useState(booking.name);
  const [age, setAge] = useState(booking.age ? String(booking.age) : "");
  const [gender, setGender] = useState<LeadGender | "">(booking.gender ?? "");
  const [answers, setAnswers] = useState<QuestionnaireAnswers>([]);
  const [submitting, setSubmitting] = useState(false);

  // The summary above the questions shows what is typed here.
  const person = { name: name.trim() || booking.name, phone: booking.phone, age: Number(age) || undefined, gender: gender || undefined };
  const { min, max } = ageLimits(questions);
  const requiredTotal = PROFILE_QUESTIONS + unansweredRequiredCount([], questions);
  const left = unansweredRequiredCount(answers, questions) + (name.trim().length >= 2 ? 0 : 1) + (age ? 0 : 1) + (gender ? 0 : 1);
  const done = requiredTotal - left;

  // After each change that moves the count, tell the customer how far along they are.
  const lastDone = useRef(done);
  useEffect(() => {
    if (lastDone.current === done) return;
    lastDone.current = done;
    showProgressToast(done, requiredTotal, "answered");
  }, [done, requiredTotal]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (left > 0 || !gender || submitting) return;
    setSubmitting(true);
    const id = showToast("pending", "Submitting your answers…");
    const result = await submitQuestionnaireAction(booking.id, { name, age: Number(age), gender, answers }).catch(
      () => ({ ok: false as const, error: "Check your connection and try again." }),
    );
    if (!result.ok) {
      setSubmitting(false);
      showToast("error", "Please check your answers", { id, description: result.error });
      return;
    }
    showToast("success", "Questionnaire submitted", { id, description: "Your Google Meet link is ready." });
    router.refresh();
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      <header>
        <p className="m-0 type-eyebrow text-accent-deep">{QUESTIONNAIRE_INTRO.kicker}</p>
        <h2 className="mt-2 mb-2 font-heading text-2xl font-bold text-ink">{QUESTIONNAIRE_INTRO.title}</h2>
        <p className="m-0 text-text">{QUESTIONNAIRE_INTRO.lead}</p>
        <p className="mt-2 mb-0 text-sm text-muted-foreground">{QUESTIONNAIRE_INTRO.note}</p>
      </header>

      <div className="space-y-2">
        <QuestionLabel number={1} text="Name" required htmlFor="q-name" />
        <Input id="q-name" autoComplete="name" maxLength={80} placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <QuestionLabel number={2} text="Age" required htmlFor="q-age" />
          <Input id="q-age" type="number" inputMode="numeric" min={min} max={max} placeholder="Your age" value={age} onChange={(e) => setAge(e.target.value)} />
        </div>
        <div className="space-y-2">
          <QuestionLabel number={3} text="Gender" required />
          <ChoiceChips options={GENDERS} value={gender ? [gender] : []} onChange={([next]) => setGender(next as LeadGender)} />
        </div>
      </div>

      <QuestionnaireFields person={person} answers={answers} onChange={setAnswers} questions={questions} firstNumber={PROFILE_QUESTIONS + 1} />

      <div className="flex flex-wrap items-center justify-end gap-3">
        {left > 0 ? (
          <p aria-live="polite" className="m-0 mr-auto text-sm text-muted-foreground">
            {left} required {left === 1 ? "answer" : "answers"} left
          </p>
        ) : null}
        <Button type="submit" size="xl" disabled={left > 0 || submitting}>
          {submitting ? "Submitting…" : "Submit questionnaire"}
        </Button>
      </div>
    </form>
  );
}
