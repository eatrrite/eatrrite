"use client";

import { format } from "date-fns";
import { toDateValue } from "@/utils/admin/dates";
import { todayIst } from "@/utils/shared/dateTime";
import { cn } from "cn";

// "Mon 9" above a week column. Today has a ring; the chosen day is filled.
export function CalendarWeekDayButton({ day, isSelected, onSelect }) {
  const isToday = toDateValue(day) === todayIst();

  return (
    <button type="button" onClick={onSelect} className="flex flex-col items-center gap-1 pb-2">
      <span className="text-[10px] font-medium text-muted-foreground sm:text-xs">{format(day, "EEE")}</span>
      <span
        className={cn(
          "inline-flex size-7 items-center justify-center rounded-full text-sm font-medium text-foreground sm:size-8",
          isToday && "ring-1 ring-primary/40",
          isSelected && "bg-primary text-primary-foreground ring-0",
        )}
      >
        {day.getDate()}
      </span>
    </button>
  );
}
