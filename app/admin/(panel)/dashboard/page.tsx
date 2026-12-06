"use client";

import { useState } from "react";
import { AdminMotion, AdminPage } from "@/components/admin/AdminPage";
import { AppointmentsChart } from "@/components/admin/dashboard/AppointmentsChart";
import { DashboardPageHeader } from "@/components/admin/dashboard/DashboardPageHeader";
import { DashboardStats } from "@/components/admin/dashboard/DashboardStats";
import { RecentLeads } from "@/components/admin/dashboard/RecentLeads";
import { TodayAppointments } from "@/components/admin/dashboard/TodayAppointments";
import { TodayTodo } from "@/components/admin/dashboard/TodayTodo";
import type { DashboardFilters } from "@/features/admin/types/dashboard";

const INITIAL_FILTERS: DashboardFilters = {
  range: "all",
  status: "all",
};

export default function AdminDashboardPage() {
  const [filters, setFilters] = useState<DashboardFilters>(INITIAL_FILTERS);

  return (
    <AdminPage>
      <AdminMotion delay={0.05}>
        <DashboardPageHeader filters={filters} onChange={setFilters} />
      </AdminMotion>

      <AdminMotion delay={0.22}>
        <DashboardStats filters={filters} />
      </AdminMotion>

      <AdminMotion delay={0.4}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 [&>*]:min-w-0">
          <AppointmentsChart />
          <TodayTodo />
          <TodayAppointments />
          <RecentLeads />
        </div>
      </AdminMotion>
    </AdminPage>
  );
}
