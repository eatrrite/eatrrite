import type { AppointmentTrendPoint } from "@/features/admin/types/dashboard";
import type { Appointment } from "@/types/appointment";
import { addDays, formatDate } from "@/utils/dateTime";

// The dashboard lists: today's appointments and the chart.

/** One day's upcoming and completed appointments, earliest first. */
export function dayAgenda(appointments: Appointment[], date: string): Appointment[] {
  const shown = appointments.filter((item) => item.date === date && (item.status === "upcoming" || item.status === "completed"));
  return shown.sort((a, b) => a.time.localeCompare(b.time));
}

/** Appointments per day for the last `days` days, ending today. Cancelled ones are not counted. */
export function appointmentTrend(appointments: Appointment[], today: string, days: number): AppointmentTrendPoint[] {
  return Array.from({ length: days }, (_, index) => {
    const date = addDays(today, index - days + 1);
    const count = appointments.filter((item) => item.date === date && item.status !== "cancelled").length;
    return { date, label: formatDate(date).replace(/^\w+, /, ""), count };
  });
}
