"use client";

import { parseISO } from "date-fns";
import { StatsCard } from "@/components/admin/dashboard/StatsCard";
import { adminNow } from "@/features/admin/utils/dates";
import { useAdminStore } from "@/features/admin/stores/useAdminStore";
import type { DashboardFilters } from "@/features/admin/types/dashboard";
import { buildDashboardStats } from "@/features/admin/utils/dashboardStats";

type DashboardStatsProps = {
  filters: DashboardFilters;
};

export function DashboardStats({ filters }: DashboardStatsProps) {
  const appointments = useAdminStore((s) => s.appointments);
  const { feeRupees } = useAdminStore((s) => s.settings);
  const cards = buildDashboardStats(
    appointments,
    filters,
    parseISO(adminNow()),
    feeRupees,
  );

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {cards.map((card) => (
        <StatsCard key={card.id} card={card} />
      ))}
    </div>
  );
}
