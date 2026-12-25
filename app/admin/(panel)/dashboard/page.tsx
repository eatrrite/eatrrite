import { AdminPage } from "@/features/admin/components/AdminPage";
import { AppointmentsChart } from "@/features/admin/components/dashboard/AppointmentsChart";
import { DashboardStats } from "@/features/admin/components/dashboard/DashboardStats";
import { DashboardWelcome } from "@/features/admin/components/dashboard/DashboardWelcome";
import { RecentLeads } from "@/features/admin/components/dashboard/RecentLeads";
import { TodayAppointments } from "@/features/admin/components/dashboard/TodayAppointments";
import { TodoCard } from "@/features/admin/components/dashboard/TodoCard";
import { listAppointments, listRecentLeads, listTodos } from "@/features/admin/services/adminQueries";
import { getBookingSettings } from "@/features/appointment/services/bookingConfig";
import { ensureProfile } from "@/features/auth/services/profiles";
import { requireAdmin } from "@/features/auth/services/session";

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const [profile, appointments, recentLeads, todos, settings] = await Promise.all([
    ensureProfile(admin),
    listAppointments(),
    listRecentLeads(),
    listTodos(),
    getBookingSettings(),
  ]);

  return (
    <AdminPage>
      <DashboardWelcome name={profile.name} appointments={appointments} />
      <DashboardStats appointments={appointments} feeRupees={settings.feeRupees} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <AppointmentsChart appointments={appointments} />
        <TodoCard todos={todos} />
        <TodayAppointments appointments={appointments} />
        <RecentLeads leads={recentLeads} />
      </div>
    </AdminPage>
  );
}
