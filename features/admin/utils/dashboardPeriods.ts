import { differenceInCalendarDays, parseISO, subMonths } from "date-fns";
import type { DashboardFilters, DashboardRange, Period } from "@/features/admin/types/dashboard";
import { toDateValue } from "@/features/admin/utils/dates";
import { addDays, istDateOf } from "@/utils/dateTime";

// The days the dashboard cards count, and the days just before to compare with.

const monthsBefore = (date: string, months: number) => toDateValue(subMonths(parseISO(date), months));

// The first day of a range that ends on `end`.
function rangeStart(range: Exclude<DashboardRange, "all">, end: string): string {
  if (range === "7d") return addDays(end, -6);
  if (range === "month") return `${end.slice(0, 8)}01`;
  if (range === "3m") return monthsBefore(end, 3);
  return monthsBefore(end, 6);
}

export function currentPeriod({ range, dateRange }: DashboardFilters, today: string): Period {
  if (dateRange?.from) return { from: toDateValue(dateRange.from), to: toDateValue(dateRange.to ?? dateRange.from) };
  if (range === "all") return { from: null, to: today };
  return { from: rangeStart(range, today), to: today };
}

/** The same length just before the current period. None for "all time". */
export function previousPeriod(filters: DashboardFilters, today: string): Period | null {
  const { from, to } = currentPeriod(filters, today);
  if (from === null) return null;
  const end = addDays(from, -1);
  if (!filters.dateRange?.from && filters.range !== "all") return { from: rangeStart(filters.range, end), to: end };
  const days = differenceInCalendarDays(parseISO(to), parseISO(from));
  return { from: addDays(end, -days), to: end };
}

export function isInPeriod(timestamp: string, { from, to }: Period): boolean {
  const date = istDateOf(timestamp);
  return date <= to && (from === null || date >= from);
}

/** What the change is measured against, under each number. */
export function trendLabel({ range, dateRange }: DashboardFilters): string {
  if (dateRange?.from) return "from prior period";
  const labels: Record<DashboardRange, string> = {
    all: "all time",
    "7d": "from prior week",
    month: "from last month",
    "3m": "from prior 3 months",
    "6m": "from prior 6 months",
  };
  return labels[range];
}
