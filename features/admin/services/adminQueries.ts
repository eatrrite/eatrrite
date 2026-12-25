import "server-only";
import { db } from "@/services/database";
import { toAppointment, toLead, toTodo, type AppointmentRow, type LeadRow, type TodoRow } from "@/features/admin/services/adminRows";

export async function listLeads() {
  const rows = await db()`select * from er_leads order by updated_at desc`;
  return (rows as LeadRow[]).map(toLead);
}

export async function listAppointments() {
  const rows = await db()`
    select id, lead_id, to_char(date, 'YYYY-MM-DD') as date, to_char(time, 'HH24:MI') as time,
      service, status, notes, meet_link, payment_id, payment_status, paid_at, questionnaire, created_at, updated_at
    from er_appointments order by date desc, time desc`;
  return (rows as AppointmentRow[]).map(toAppointment);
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
  return rows as { date: string; time: string }[];
}
