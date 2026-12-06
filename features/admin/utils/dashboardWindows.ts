import { differenceInCalendarDays, endOfDay, startOfDay, startOfMonth, subDays, subMonths } from "date-fns";
import type { DateRange } from "react-day-picker";
import type { DashboardRange, DateWindow } from "@/features/admin/types/dashboard";

// The stretches of time the dashboard cards count in, and the stretch before each to compare with.

// The start of a range that ends on `end`. "all" never reaches here.
function rangeStart(range: Exclude<DashboardRange, "all">, end: Date): Date {
  if (range === "7d") return startOfDay(subDays(end, 6));
  if (range === "month") return startOfMonth(end);
  if (range === "3m") return startOfDay(subMonths(end, 3));
  return startOfDay(subMonths(end, 6));
}

export function getRangeWindow(range: DashboardRange, reference: Date): DateWindow {
  const end = endOfDay(reference);
  if (range === "all") return { start: null, end };
  return { start: rangeStart(range, reference), end };
}

export function getCustomWindow(dateRange: DateRange): DateWindow | null {
  if (!dateRange.from) return null;
  return { start: startOfDay(dateRange.from), end: endOfDay(dateRange.to ?? dateRange.from) };
}

/** The same kind of range, just before the current one. None for "all time". */
export function getPreviousWindow(range: DashboardRange, reference: Date): DateWindow | null {
  if (range === "all") return null;
  const current = getRangeWindow(range, reference);
  if (!current.start) return null;
  const end = endOfDay(subDays(current.start, 1));
  return { start: rangeStart(range, end), end };
}

/** As many days as the picked range, just before it. */
export function getCustomPreviousWindow(dateRange: DateRange): DateWindow | null {
  const current = getCustomWindow(dateRange);
  if (!current?.start) return null;
  const days = differenceInCalendarDays(current.end, current.start);
  const end = endOfDay(subDays(current.start, 1));
  return { start: startOfDay(subDays(end, days)), end };
}

export function isInWindow(iso: string, window: DateWindow): boolean {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return false;
  if (window.start && time < window.start.getTime()) return false;
  return time <= window.end.getTime();
}

export function trendLabelFor(range: DashboardRange, hasCustomRange: boolean): string {
  if (hasCustomRange) return "from prior period";
  if (range === "7d") return "from prior week";
  if (range === "month") return "from last month";
  if (range === "3m") return "from prior 3 months";
  if (range === "6m") return "from prior 6 months";
  return "all time";
}
