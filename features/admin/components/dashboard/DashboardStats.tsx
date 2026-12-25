"use client";

import { useState } from "react";
import { CalendarCheck2, CalendarClock, IndianRupee, WalletCards } from "lucide-react";
import { DashboardFiltersBar } from "@/features/admin/components/dashboard/DashboardFiltersBar";
import { StatCard } from "@/features/admin/components/StatCard";
import type { DashboardFilters, Period } from "@/features/admin/types/dashboard";
import { currentPeriod, previousPeriod, trendLabel } from "@/features/admin/utils/dashboardPeriods";
import { countCompleted, countDue, countUpcoming, percentChange, sumRevenue } from "@/features/admin/utils/dashboardStats";
import type { Appointment } from "@/types/appointment";
import { todayIst } from "@/utils/dateTime";

type DashboardStatsProps = { appointments: Appointment[]; feeRupees: number };

// The "Overview": its filters and the four totals, each with its change from the period before.
export function DashboardStats({ appointments, feeRupees }: DashboardStatsProps) {
  const [filters, setFilters] = useState<DashboardFilters>({ range: "all", status: "all" });
  const shown = filters.status === "all" ? appointments : appointments.filter((item) => item.status === filters.status);
  const current = currentPeriod(filters, todayIst());
  const previous = previousPeriod(filters, todayIst());
  const note = trendLabel(filters);

  function trend(count: (period: Period) => number): number | null {
    return previous ? percentChange(count(current), count(previous)) : null;
  }

  const upcoming = (period: Period) => countUpcoming(shown, period);
  const completed = (period: Period) => countCompleted(shown, period);
  const due = (period: Period) => countDue(shown, period);
  const revenue = (period: Period) => sumRevenue(shown, period, feeRupees);

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="m-0 type-eyebrow text-xl">Overview</p>
          <p className="m-0 text-sm text-muted-foreground">Totals for the filters you pick.</p>
        </div>
        <DashboardFiltersBar filters={filters} onChange={setFilters} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Appointments Upcoming" value={String(upcoming(current))} icon={CalendarClock} tone="teal" note={note} trendPercent={trend(upcoming)} />
        <StatCard label="Appointments Completed" value={String(completed(current))} icon={CalendarCheck2} tone="leaf" note={note} trendPercent={trend(completed)} />
        <StatCard label="Due Payments" value={String(due(current))} icon={WalletCards} tone="gold" note={note} trendPercent={trend(due)} />
        <StatCard label="Revenue" value={`₹${revenue(current).toLocaleString("en-IN")}`} icon={IndianRupee} tone="coral" note={note} trendPercent={trend(revenue)} />
      </div>
    </>
  );
}
