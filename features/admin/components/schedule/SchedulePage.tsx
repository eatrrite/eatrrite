"use client";

import { useState } from "react";
import { Clock3 } from "lucide-react";
import { AdminPage } from "@/features/admin/components/AdminPage";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { ConfirmDialog } from "@/features/admin/components/ConfirmDialog";
import { ScheduleDayCard } from "@/features/admin/components/schedule/ScheduleDayCard";
import { WEEKDAY_LABELS } from "@/features/admin/constants/schedule";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { saveScheduleAction } from "@/features/admin/services/scheduleActions";
import { closingChange, weekHasProblems, type ClosingChange } from "@/features/admin/utils/schedule";
import type { DaySchedule } from "@/types/schedule";

// The weekly hours. Every change shows at once and saves the whole week. While a window has a
// problem nothing is saved: it stays on screen with its message until the change that fixes it.
// The hours on screen are this page's own copy, so a background reload never overwrites an edit.
export function SchedulePage({ savedDays }: { savedDays: DaySchedule[] }) {
  const [days, setDays] = useState(savedDays);
  /** A change that takes hours away, waiting for a yes. */
  const [closing, setClosing] = useState<ClosingChange | null>(null);
  const { save } = useAdminSave();

  async function saveDay(changed: DaySchedule) {
    const before = days;
    const next = days.map((day) => (day.day === changed.day ? changed : day));
    setDays(next);
    if (weekHasProblems(next)) return;
    const saved = await save(() => saveScheduleAction(next), { pending: "Saving the schedule…", done: "Schedule saved. The website shows the new hours.", failed: "Schedule not saved" });
    if (!saved) setDays(before);
  }

  // Closing a day or removing a window asks first; anything else saves straight away.
  function change(day: DaySchedule, changed: DaySchedule) {
    const risky = closingChange(day, changed);
    if (risky) return setClosing(risky);
    saveDay(changed);
  }

  function confirmClosing(changed: DaySchedule) {
    setClosing(null);
    saveDay(changed);
  }

  return (
    <AdminPage>
      <AdminPageHeader
        eyebrow="Schedule"
        title="Consultation Schedule"
        description="Set your consultation hours for each day. You can add multiple time slots if you have breaks during the day."
      >
        <aside className="flex max-w-sm items-start gap-3 rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-foreground">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-ink">
            <Clock3 className="size-4" />
          </span>
          <p>These timings will be used for appointment booking and availability.</p>
        </aside>
      </AdminPageHeader>

      <div className="space-y-3">
        {days.map((day) => <ScheduleDayCard key={day.day} day={day} onChange={(changed) => change(day, changed)} />)}
      </div>

      {closing ? (
        <ConfirmDialog
          title={closing.closesDay ? `Mark ${WEEKDAY_LABELS[closing.changed.day]} as closed?` : "Remove time slot?"}
          description={closing.closesDay ? "Leads will not be able to book consultations on this day while it stays closed." : `This removes one working window from ${WEEKDAY_LABELS[closing.changed.day]}.`}
          confirmLabel={closing.closesDay ? "Close day" : "Remove slot"}
          pendingLabel="Saving…"
          pending={false}
          onConfirm={() => confirmClosing(closing.changed)}
          onClose={() => setClosing(null)}
        />
      ) : null}
    </AdminPage>
  );
}
