import { AdminPage } from "@/components/admin/AdminPage";
import { AppointmentsChart } from "@/components/admin/dashboard/AppointmentsChart";
import { DashboardStats } from "@/components/admin/dashboard/DashboardStats";
import { DashboardWelcome } from "@/components/admin/dashboard/DashboardWelcome";
import { RecentLeads } from "@/components/admin/dashboard/RecentLeads";
import { TodayAppointments } from "@/components/admin/dashboard/TodayAppointments";
import { TodoCard } from "@/components/admin/dashboard/TodoCard";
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
