"use client";

import { EyeOff, Globe } from "lucide-react";
import { useAdminSave } from "@/features/admin/hooks/useAdminSave";
import { setSlotHiddenAction } from "@/features/admin/services/scheduleActions";
import { formatDate, formatTime, todayIst } from "@/utils/dateTime";
import { cn } from "cn";

type CalendarDayHiddenSlotsProps = {
  date: string;
  /** Start times still free on this day. Booked ones are left out: they are already taken. */
  times: string[];
  hiddenTimes: string[];
};

// The website's start times for one day. Tap a time to hide it from customers or show it again.
export function CalendarDayHiddenSlots({ date, times, hiddenTimes }: CalendarDayHiddenSlotsProps) {
  const { saving, save } = useAdminSave();
  if (date < todayIst() || times.length === 0) return null;

  function toggle(time: string) {
    const hide = !hiddenTimes.includes(time);
    const slot = `${formatDate(date)}, ${formatTime(time)}`;
    save(() => setSlotHiddenAction(date, time, hide), {
      done: hide ? `${slot} is hidden from the website` : `${slot} shows on the website again`,
      failed: "Slot not changed",
    });
  }

  return (
    <section aria-label="Website slots" className="mt-4 shrink-0 rounded-xl border border-border/70 bg-beige/60 p-3">
      <p className="m-0 flex items-center gap-1.5 text-sm font-semibold text-ink"><Globe className="size-3.5 text-primary" />Website slots</p>
      <p className="mt-0.5 mb-2.5 text-xs text-muted-foreground">Tap a time to hide it from the booking page.</p>
      <div className="flex flex-wrap gap-1.5">
        {times.map((time) => {
          const hidden = hiddenTimes.includes(time);
          return (
            <button
              key={time}
              type="button"
              aria-pressed={hidden}
              disabled={saving}
              title={hidden ? "Hidden: tap to show on the website" : "Shown: tap to hide from the website"}
              onClick={() => toggle(time)}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs tabular-nums transition-colors",
                hidden ? "border-dashed border-border bg-muted text-muted-foreground line-through" : "border-primary/30 bg-card text-primary hover:border-primary hover:bg-primary hover:text-white",
              )}
            >
              {hidden ? <EyeOff className="size-3" /> : null}
              {formatTime(time)}
            </button>
          );
        })}
      </div>
    </section>
  );
}
