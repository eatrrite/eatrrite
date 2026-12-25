"use client";

import { isSameDay, isSameMonth } from "date-fns";
import { toDateValue } from "@/features/admin/utils/dates";
import { todayIst } from "@/utils/dateTime";
import { cn } from "cn";

const MAX_DOTS = 8;

type CalendarMonthCellProps = {
  day: Date;
  /** The chosen date; its month is the one on screen. */
  selected: Date;
  dots: string[];
  onSelect: () => void;
};

export function CalendarMonthCell({ day, selected, dots, onSelect }: CalendarMonthCellProps) {
  const isSelected = isSameDay(day, selected);
  const inMonth = isSameMonth(day, selected);
  const isToday = toDateValue(day) === todayIst();

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex h-full min-h-0 flex-col items-center gap-1 rounded-xl border border-transparent p-1 transition-colors sm:gap-1.5 sm:p-1.5",
        isSelected ? "bg-primary/5" : "hover:bg-beige",
      )}
    >
      <span
        className={cn(
          "inline-flex size-6 items-center justify-center rounded-full text-xs font-medium sm:size-8 sm:text-sm",
          inMonth ? "text-foreground" : "text-muted-foreground/45",
          isToday && "ring-1 ring-primary/40",
          isSelected && "bg-primary text-primary-foreground ring-0",
        )}
      >
        {day.getDate()}
      </span>
      {/* One dot per appointment, up to two rows of four: a full day (7 under the booking
          rules) shows every dot. The two-row space is always kept, so all cells line up. */}
      <span className="flex h-4 max-w-9 flex-wrap content-start justify-center gap-1">
        {dots.slice(0, MAX_DOTS).map((dotClass, index) => (
          <span key={`${dotClass}-${index}`} className={cn("size-1.5 rounded-full", dotClass)} />
        ))}
      </span>
      {dots.length > 0 ? <span className="sr-only">{dots.length} appointments</span> : null}
    </button>
  );
}
