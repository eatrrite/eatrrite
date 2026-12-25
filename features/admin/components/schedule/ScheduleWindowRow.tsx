"use client";

import { Trash2 } from "lucide-react";
import { TimeSelect } from "@/features/admin/components/forms/TimeSelect";
import { Button } from "@/components/ui/button";
import { HALF_HOUR_TIMES } from "@/features/admin/constants/schedule";
import type { WorkingWindow } from "@/types/schedule";

type ScheduleWindowRowProps = {
  window: WorkingWindow;
  canRemove: boolean;
  /** What is wrong with this window; it is not saved until fixed. */
  problem?: string;
  onChange: (changes: Partial<WorkingWindow>) => void;
  onRemove: () => void;
};

// One working window: from, to, and a button to remove it.
export function ScheduleWindowRow({ window, canRemove, problem, onChange, onRemove }: ScheduleWindowRowProps) {
  return (
    <div>
      <div className="flex items-center gap-1.5 sm:gap-3">
        <div className="min-w-0 flex-1 sm:max-w-[11rem]">
          <TimeSelect
            options={HALF_HOUR_TIMES}
            id={`window-${window.id}-open`}
            value={window.openTime}
            onChange={(openTime) => onChange({ openTime })}
          />
        </div>
        <span className="text-sm text-muted-foreground">–</span>
        <div className="min-w-0 flex-1 sm:max-w-[11rem]">
          <TimeSelect
            options={HALF_HOUR_TIMES}
            id={`window-${window.id}-close`}
            value={window.closeTime}
            onChange={(closeTime) => onChange({ closeTime })}
          />
        </div>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="Remove time slot"
          disabled={!canRemove}
          className="shrink-0"
          onClick={onRemove}
        >
          <Trash2 className="size-3.5 text-destructive" />
        </Button>
      </div>
      {problem ? (
        <p
          role="alert"
          className="mt-1.5 mb-0 text-xs font-medium text-alert-text"
        >
          {problem} Not saved yet.
        </p>
      ) : null}
    </div>
  );
}
