import { differenceInCalendarDays, parseISO, subMonths } from "date-fns";
import { toDateValue } from "@/utils/admin/dates";
import { addDays, istDateOf } from "@/utils/shared/dateTime";

// The days the dashboard cards count, and the days just before to compare with.

const monthsBefore = (date, months) => toDateValue(subMonths(parseISO(date), months));

// The first day of a range that ends on `end`.
function rangeStart(range, end) {
  if (range === "7d") return addDays(end, -6);
  if (range === "month") return `${end.slice(0, 8)}01`;
  if (range === "3m") return monthsBefore(end, 3);
  return monthsBefore(end, 6);
}

export function currentPeriod({ range, dateRange }, today) {
  if (dateRange?.from) return { from: toDateValue(dateRange.from), to: toDateValue(dateRange.to ?? dateRange.from) };
  if (range === "all") return { from: null, to: today };
  return { from: rangeStart(range, today), to: today };
}

/** The same length just before the current period. None for "all time". */
export function previousPeriod(filters, today) {
  const { from, to } = currentPeriod(filters, today);
  if (from === null) return null;
  const end = addDays(from, -1);
  if (!filters.dateRange?.from && filters.range !== "all") return { from: rangeStart(filters.range, end), to: end };
  const days = differenceInCalendarDays(parseISO(to), parseISO(from));
  return { from: addDays(end, -days), to: end };
}

export function isInPeriod(timestamp, { from, to }) {
  const date = istDateOf(timestamp);
  return date <= to && (from === null || date >= from);
}

/** What the change is measured against, under each number. */
export function trendLabel({ range, dateRange }) {
  if (dateRange?.from) return "from prior period";
  const labels = {
    all: "all time",
    "7d": "from prior week",
    month: "from last month",
    "3m": "from prior 3 months",
    "6m": "from prior 6 months",
  };
  return labels[range];
}
