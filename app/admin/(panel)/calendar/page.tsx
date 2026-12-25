import { CalendarPage } from "@/features/admin/components/calendar/CalendarPage";
import { getBookingConfig, listAppointments, listHiddenSlots, listLeads } from "@/features/admin/services/adminQueries";
import { requireAdmin } from "@/features/auth/services/session";

export default async function AdminCalendarPage() {
  await requireAdmin();
  const [appointments, leads, hiddenSlots, config] = await Promise.all([listAppointments(), listLeads(), listHiddenSlots(), getBookingConfig()]);
  return <CalendarPage appointments={appointments} leads={leads} hiddenSlots={hiddenSlots} config={config} />;
}
