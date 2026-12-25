import "server-only";
import { toAppointment, toLead, toTodo, type AppointmentRow, type LeadRow, type TodoRow } from "@/features/admin/services/adminRows";
import type { RecentLead } from "@/features/admin/types/dashboard";
import type { BookingConfig } from "@/features/admin/types/appointments";
import { getBookingSettings, getScheduleDays, getServices } from "@/features/appointment/services/bookingConfig";
import type { OccupiedSlot } from "@/features/appointment/types/slots";
import { db } from "@/services/database";

// What the admin pages read. Every page checks the session (requireAdmin) before calling these.

export async function listLeads() {
  const rows = await db()`
    select *, (select count(*)::int from er_appointments where lead_id = er_leads.id) as appointment_count
    from er_leads order by updated_at desc`;
  return (rows as LeadRow[]).map(toLead);
}

export async function listAppointments() {
  const rows = await db()`
    select a.id, a.lead_id, l.name as lead_name, to_char(a.date, 'YYYY-MM-DD') as date, to_char(a.time, 'HH24:MI') as time,
      a.service, a.status, a.notes, a.meet_link, a.payment_id, a.payment_status, a.paid_at,
      jsonb_array_length(a.questionnaire) > 0 as answered, a.created_at, a.updated_at
    from er_appointments a join er_leads l on l.id = a.lead_id
    order by a.date desc, a.time desc`;
  return (rows as AppointmentRow[]).map(toAppointment);
}

// The leads changed last, with the date of their latest appointment.
export async function listRecentLeads(): Promise<RecentLead[]> {
  const rows = await db()`
    select id, name, (select to_char(max(date), 'YYYY-MM-DD') from er_appointments where lead_id = er_leads.id) as "lastAppointment"
    from er_leads order by updated_at desc limit 5`;
  return rows as RecentLead[];
}

export async function listTodos() {
  const rows = await db()`select id, label, done, to_char(date, 'YYYY-MM-DD') as date from er_todos order by date desc, created_at desc`;
  return (rows as TodoRow[]).map(toTodo);
}

// Hidden start times from today on (older ones no longer matter).
export async function listHiddenSlots() {
  const rows = await db()`
    select to_char(date, 'YYYY-MM-DD') as date, to_char(time, 'HH24:MI') as time
    from er_hidden_slots where date >= (now() at time zone 'Asia/Kolkata')::date order by date, time`;
  return rows as OccupiedSlot[];
}

// The three numbers on the Account page.
export async function countRecords() {
  const [row] = await db()`
    select (select count(*)::int from er_leads) as leads,
      (select count(*)::int from er_appointments) as appointments,
      (select count(*)::int from er_todos where not done) as "openTodos"`;
  return row as { leads: number; appointments: number; openTodos: number };
}

// The hours, rules and services the appointment form follows.
export async function getBookingConfig(): Promise<BookingConfig> {
  const [days, settings, services] = await Promise.all([getScheduleDays(), getBookingSettings(), getServices()]);
  return { days, settings, services };
}
