import { format, parseISO } from "date-fns";
import type { AppointmentTrendPoint, DashboardAppointment, DashboardAppointmentStatus, RecentLeadRow } from "@/features/admin/types/dashboard";
import { addDays, displayDate } from "@/features/appointment/utils/time";
import type { Appointment, AppointmentStatus } from "@/types/appointment";
import type { Lead } from "@/types/lead";

// The dashboard lists: today's appointments, recent leads and the 7-day chart.

function toDashboardStatus(status: AppointmentStatus): DashboardAppointmentStatus | null {
  if (status === "completed") return "completed";
  if (status === "upcoming") return "upcoming";
  return null;
}

/** Today's upcoming and completed appointments, earliest first. */
export function buildTodayAppointments(
  appointments: Appointment[],
  leadName: (leadId: string) => string,
  todayKey: string,
): DashboardAppointment[] {
  const rows: DashboardAppointment[] = [];
  for (const item of appointments) {
    const status = toDashboardStatus(item.status);
    if (item.date !== todayKey || !status) continue;
    rows.push({ id: item.id, time: item.time, leadName: leadName(item.leadId), service: item.service, status });
  }
  return rows.sort((a, b) => a.time.localeCompare(b.time));
}

// A lead's latest appointment, by date and time.
function latestAppointment(appointments: Appointment[], leadId: string): Appointment | undefined {
  const theirs = appointments.filter((item) => item.leadId === leadId);
  return theirs.sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))[0];
}

/** The most recently updated leads, with their latest appointment's date. */
export function buildRecentLeadRows(leads: Lead[], appointments: Appointment[], limit = 5): RecentLeadRow[] {
  const recent = [...leads].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, limit);
  return recent.map((lead) => {
    const last = latestAppointment(appointments, lead.id);
    const lastAppointmentLabel = last ? format(parseISO(last.date), "MMM d, yyyy") : "No appointments yet";
    return { id: lead.id, name: lead.name, lastAppointmentLabel };
  });
}

/** Appointments per day for the last `days` days, ending today. Cancelled ones are not counted. */
export function appointmentTrend(appointments: Appointment[], today: string, days = 7): AppointmentTrendPoint[] {
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(today, index - days + 1);
    const count = appointments.filter((item) => item.date === date && item.status !== "cancelled").length;
    return { date, label: displayDate(date).replace(/^\w+, /, ""), count };
  });
}
