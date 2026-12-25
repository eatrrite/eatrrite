"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { QuestionnaireFields } from "@/components/appointment/questionnaire/QuestionnaireFields";
import { ChoiceChips } from "@/components/shared/form/ChoiceChips";
import { QuestionLabel } from "@/components/appointment/questionnaire/QuestionLabel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QUESTIONNAIRE_INTRO } from "@/constants/appointment/questionnaireIntro";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { submitQuestionnaire } from "@/services/appointment/bookingService";
import { showProgressToast } from "@/utils/shared/showProgressToast";
import { showToast } from "@/utils/shared/showToast";
import { ageLimits, unansweredRequiredCount } from "@/utils/appointment/questionnaire";

const GENDERS = ["Female", "Male"];
// Name, age and gender come first, then the questions the admin form shows in step 2.
const PROFILE_QUESTIONS = 3;

// The questionnaire the customer fills in after paying. Same questions as the admin's step 2
// (from the API), plus name, age and gender. The name starts as what they typed when booking.
// Submitting saves the answers on the appointment; the page then shows the Meet link.
export function QuestionnaireForm({ booking, questions }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(booking.name);
  const [age, setAge] = useState(booking.age ? String(booking.age) : "");
  const [gender, setGender] = useState(booking.gender ?? "");
  const [answers, setAnswers] = useState([]);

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

  const questionnaire = useMutation({
    mutationFn: () => submitQuestionnaire(booking.id, { name, age: Number(age), gender, answers }),
    onMutate: () => showToast("pending", "Submitting your answers…"),
    onSuccess: ({ meetLink }, _values, toastId) => {
      showToast("success", "Questionnaire submitted", { id: toastId, description: "Your Google Meet link is ready." });
      queryClient.setQueryData(QUERY_KEYS.BOOKING(booking.id), { ...booking, name: person.name, meetLink });
    },
    onError: (error, _values, toastId) => showToast("error", "Please check your answers", { id: toastId, description: error.message }),
  });
  const submitting = questionnaire.isPending;

  function submit(event) {
    event.preventDefault();
    if (left > 0 || !gender || submitting) return;
    questionnaire.mutate();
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
          <ChoiceChips options={GENDERS} value={gender ? [gender] : []} onChange={([next]) => setGender(next)} />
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
