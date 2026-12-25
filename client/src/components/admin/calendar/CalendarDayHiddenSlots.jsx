"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EyeOff, Globe } from "lucide-react";
import { updateHiddenSlot } from "@/services/admin/scheduleService";
import { formatDate, formatTime, todayIst } from "@/utils/shared/dateTime";
import { showToast } from "@/utils/shared/showToast";
import { cn } from "cn";

// "Mon, 9 Nov, 11:30 AM"
const slotName = ({ date, time }) => `${formatDate(date)}, ${formatTime(time)}`;

// The website's start times for one day. Tap a time to hide it from customers or show it again.
export function CalendarDayHiddenSlots({ date, times, hiddenTimes }) {
  const queryClient = useQueryClient();
  const toggle = useMutation({
    mutationFn: updateHiddenSlot,
    onMutate: () => showToast("pending", "Saving…"),
    onSuccess: async (_data, slot, toastId) => {
      await queryClient.invalidateQueries();
      showToast("success", slot.hidden ? `${slotName(slot)} is hidden from the website` : `${slotName(slot)} shows on the website again`, { id: toastId });
    },
    onError: (error, _values, toastId) => showToast("error", "Slot not changed", { id: toastId, description: error.message }),
  });

  if (date < todayIst() || times.length === 0) return null;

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
              disabled={toggle.isPending}
              title={hidden ? "Hidden: tap to show on the website" : "Shown: tap to hide from the website"}
              onClick={() => toggle.mutate({ date, time, hidden: !hidden })}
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
