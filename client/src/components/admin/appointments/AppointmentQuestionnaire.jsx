"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppointmentQuestionnaireLink } from "@/components/admin/appointments/AppointmentQuestionnaireLink";
import { QuestionnaireAnswersList } from "@/components/admin/appointments/QuestionnaireAnswersList";
import { QuestionnaireDialog } from "@/components/admin/appointments/QuestionnaireDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchQuestionnaire } from "@/services/admin/appointmentsService";

// The questionnaire in the appointment details: the answers, or the link to share while there are
// none. The answers are loaded here, only for the appointment that is open.
export function AppointmentQuestionnaire({ appointment }) {
  const [editing, setEditing] = useState(false);
  const { id, answered, status } = appointment;
  const { data: questionnaire, error } = useQuery({ queryKey: QUERY_KEYS.QUESTIONNAIRE(id), queryFn: () => fetchQuestionnaire(id) });

  return (
    <div className="space-y-2 rounded-xl border border-border px-3.5 py-3">
      <div className="flex items-center justify-between gap-2">
        <p className="m-0 text-xs font-medium text-muted-foreground">Questionnaire</p>
        <Button type="button" size="sm" variant="ghost" disabled={!questionnaire} onClick={() => setEditing(true)}>
          {answered ? "Edit answers" : "Fill in for the lead"}
        </Button>
      </div>

      {error ? <p role="alert" className="m-0 text-sm text-alert-text">{error.message}</p> : null}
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
