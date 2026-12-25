"use client";

import { format } from "date-fns";
import { CalendarDays, Check } from "lucide-react";
import type { DateRange } from "react-day-picker";

export type DateFilterPreset<T extends string> = { value: T; label: string };

/** "Dec 1, 2026 - Dec 7, 2026", for picked dates. */
export function rangeLabel(range?: DateRange): string {
  if (!range?.from) return "Select date range";
  if (!range.to) return format(range.from, "LLL d, yyyy");
  return `${format(range.from, "LLL d, yyyy")} - ${format(range.to, "LLL d, yyyy")}`;
}

// One row of the date filter's menu.
export const DATE_FILTER_ITEM_CLASS =
  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-md py-2 pr-2 pl-2.5 text-left text-sm whitespace-nowrap outline-none hover:bg-accent focus-visible:bg-accent";

type DateFilterPresetsProps<T extends string> = {
  presets: readonly DateFilterPreset<T>[];
  preset: T;
  range?: DateRange;
  label: string;
  onPick: (preset: T) => void;
  onCustom: () => void;
};

// The date filter's menu: each preset, a tick on the one in use, then "Custom range…".
export function DateFilterPresets<T extends string>({ presets, preset, range, label, onPick, onCustom }: DateFilterPresetsProps<T>) {
  const custom = Boolean(range?.from);

  return (
    <div role="menu" aria-label={label}>
      {presets.map((item) => (
        <button
          key={item.value}
          type="button"
          role="menuitemradio"
          aria-checked={!custom && item.value === preset}
          className={DATE_FILTER_ITEM_CLASS}
          onClick={() => onPick(item.value)}
        >
          {item.label}
          {!custom && item.value === preset ? (
            <Check className="size-4 text-primary" />
          ) : null}
        </button>
      ))}
      <div className="my-1 h-px bg-border" />
      <button
        type="button"
        role="menuitemradio"
        aria-checked={custom}
        className={DATE_FILTER_ITEM_CLASS}
        onClick={onCustom}
      >
        <span className="flex items-center gap-2">
          <CalendarDays className="size-4 text-muted-foreground" />
          {custom ? rangeLabel(range) : "Custom range…"}
        </span>
        {custom ? <Check className="size-4 text-primary" /> : null}
      </button>
    </div>
  );
}
