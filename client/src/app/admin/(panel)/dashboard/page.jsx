"use client";

import { useQuery } from "@tanstack/react-query";
import { AdminPage } from "@/components/admin/AdminPage";
import { AppointmentsChart } from "@/components/admin/dashboard/AppointmentsChart";
import { DashboardStats } from "@/components/admin/dashboard/DashboardStats";
import { DashboardWelcome } from "@/components/admin/dashboard/DashboardWelcome";
import { RecentLeads } from "@/components/admin/dashboard/RecentLeads";
import { TodayAppointments } from "@/components/admin/dashboard/TodayAppointments";
import { TodoCard } from "@/components/admin/dashboard/TodoCard";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchAppointments } from "@/services/admin/appointmentsService";
import { fetchRecentLeads } from "@/services/admin/dashboardService";
import { fetchProfile } from "@/services/admin/profileService";
import { fetchTodos } from "@/services/admin/todosService";
import { fetchBookingConfig } from "@/services/appointment/bookingService";

export default function AdminDashboardPage() {
  const profile = useQuery({ queryKey: QUERY_KEYS.PROFILE, queryFn: fetchProfile });
  const appointments = useQuery({ queryKey: QUERY_KEYS.APPOINTMENTS, queryFn: fetchAppointments });
  const recentLeads = useQuery({ queryKey: QUERY_KEYS.RECENT_LEADS, queryFn: fetchRecentLeads });
  const todos = useQuery({ queryKey: QUERY_KEYS.TODOS, queryFn: fetchTodos });
  const config = useQuery({ queryKey: QUERY_KEYS.BOOKING_CONFIG, queryFn: fetchBookingConfig });
  const queries = [profile, appointments, recentLeads, todos, config];

  const failed = queries.find((query) => query.isLoadingError);
  if (failed) return <ErrorState error={failed.error} retry={failed.refetch} />;
  if (queries.some((query) => query.isPending)) return <LoadingState className="min-h-[60dvh]" />;

  return (
    <AdminPage>
      <DashboardWelcome name={profile.data.name} appointments={appointments.data} />
      <DashboardStats appointments={appointments.data} feeRupees={config.data.settings.feeRupees} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <AppointmentsChart appointments={appointments.data} />
        <TodoCard todos={todos.data} />
        <TodayAppointments appointments={appointments.data} />
        <RecentLeads leads={recentLeads.data} />
      </div>
    </AdminPage>
  );
}
