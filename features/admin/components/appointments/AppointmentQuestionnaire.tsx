"use client";

import { useEffect, useState } from "react";
import { AppointmentQuestionnaireLink } from "@/features/admin/components/appointments/AppointmentQuestionnaireLink";
import { QuestionnaireAnswersList } from "@/features/admin/components/appointments/QuestionnaireAnswersList";
import { QuestionnaireDialog } from "@/features/admin/components/appointments/QuestionnaireDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { getQuestionnaireAction } from "@/features/admin/services/questionnaireActions";
import type { AppointmentQuestionnaire as Questionnaire } from "@/features/admin/types/appointments";
import type { Appointment } from "@/types/appointment";

// The questionnaire in the appointment details: the answers, or the link to share while there are
// none. The answers are loaded here, only for the appointment that is open.
export function AppointmentQuestionnaire({ appointment }: { appointment: Appointment }) {
  const [questionnaire, setQuestionnaire] = useState<Questionnaire | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const { id, answered, status, updatedAt } = appointment;

  // `updatedAt` loads them again after a change. A late answer for a closed one is ignored.
  useEffect(() => {
    let closed = false;

    async function load() {
      const result = await getQuestionnaireAction(id).catch(() => ({ ok: false as const, error: "Check your connection and open this appointment again." }));
      if (closed) return;
      setError(result.ok ? null : result.error);
      if (result.ok) setQuestionnaire(result.questionnaire);
    }

    load();
    return () => {
      closed = true;
    };
  }, [id, updatedAt]);

  return (
    <div className="space-y-2 rounded-xl border border-border px-3.5 py-3">
      <div className="flex items-center justify-between gap-2">
        <p className="m-0 text-xs font-medium text-muted-foreground">Questionnaire</p>
        <Button type="button" size="sm" variant="ghost" disabled={!questionnaire} onClick={() => setEditing(true)}>
          {answered ? "Edit answers" : "Fill in for the lead"}
        </Button>
      </div>

      {error ? <p role="alert" className="m-0 text-sm text-alert-text">{error}</p> : null}
      {answered && !questionnaire && !error ? <p className="m-0 text-sm text-muted-foreground">Loading the answers…</p> : null}
      {answered && questionnaire ? <QuestionnaireAnswersList questionnaire={questionnaire} /> : null}
      {!answered ? (
        <EmptyState size="sm" image="questionnaire" title="No answers yet" description="The lead fills this in from the questionnaire link, or you can fill it in for them." />
      ) : null}
      {!answered && status !== "cancelled" ? <AppointmentQuestionnaireLink appointmentId={id} /> : null}

      {editing && questionnaire ? <QuestionnaireDialog appointmentId={id} questionnaire={questionnaire} onClose={() => setEditing(false)} /> : null}
    </div>
  );
}
