import { AppointmentsPage } from "@/features/admin/components/appointments/AppointmentsPage";
import { getBookingConfig, listAppointments, listLeads } from "@/features/admin/services/adminQueries";
import { requireAdmin } from "@/features/auth/services/session";

export default async function AdminAppointmentsPage() {
  await requireAdmin();
  const [appointments, leads, config] = await Promise.all([listAppointments(), listLeads(), getBookingConfig()]);
  return <AppointmentsPage appointments={appointments} leads={leads} config={config} />;
}
