"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AdminCard, AdminCardHeader } from "@/features/admin/components/AdminCard";
import { FilterSelect } from "@/features/admin/components/forms/FilterSelect";
import { EmptyState } from "@/components/shared/EmptyState";
import { appointmentTrend } from "@/features/admin/utils/dashboard";
import type { Appointment } from "@/types/appointment";
import { todayIst } from "@/utils/dateTime";

const DAYS_OPTIONS = [
  { value: "7", label: "Last 7 days" },
  { value: "14", label: "Last 14 days" },
  { value: "30", label: "Last 30 days" },
] as const;

type ChartTooltipProps = { active?: boolean; payload?: { value: number }[]; label?: string };

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">
        {payload[0]?.value} appointments
      </p>
      <p className="mt-0.5 text-muted-foreground">{label}</p>
    </div>
  );
}

export function AppointmentsChart({ appointments }: { appointments: Appointment[] }) {
  const [days, setDays] = useState<(typeof DAYS_OPTIONS)[number]["value"]>("7");
  const data = appointmentTrend(appointments, todayIst(), Number(days));

  return (
    <AdminCard>
      <AdminCardHeader
        icon={<CalendarDays className="size-4" />}
        tone="gold"
        title="Appointments"
        subtitle={`Daily appointments for the last ${days} days`}
        action={<FilterSelect label="Period" value={days} options={DAYS_OPTIONS} onChange={setDays} />}
      />
      {data.every((point) => point.count === 0) ? (
        <EmptyState size="sm" image="chart" title="No appointments in this period" description="The chart fills in as consultations are booked." className="min-h-60" />
      ) : (
      <div className="min-h-0 flex-1 pt-2">
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="apptFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="var(--border)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            />
            <YAxis
              // Scales to the busiest day (at most 7 a day under the booking rules), whole numbers only.
              domain={[0, (dataMax: number) => Math.max(4, Math.ceil(dataMax * 1.25))]}
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            />
            <Tooltip
              cursor={{ stroke: "var(--primary)", strokeDasharray: "4 4" }}
              content={<ChartTooltip />}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="var(--primary)"
              strokeWidth={2.5}
              fill="url(#apptFill)"
              dot={{ r: 4, fill: "var(--accent)", stroke: "var(--card)", strokeWidth: 2 }}
              activeDot={{ r: 6, fill: "var(--accent)", stroke: "var(--primary)", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      )}
    </AdminCard>
  );
}
