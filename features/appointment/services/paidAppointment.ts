import "server-only";
import { BOOKING_LOCK } from "@/features/appointment/services/bookingDb";
import type { BookingInput } from "@/features/appointment/types/booking";
import { db } from "@/services/database";

const formatPhone = (phone: string) => `${phone.slice(0, 5)} ${phone.slice(5)}`;

export async function appointmentForPayment(paymentId: string): Promise<string | null> {
  const [row] = await db()`select id from er_appointments where payment_id = ${paymentId}`;
  return row ? String(row.id) : null;
}

// Saves the lead and the paid appointment in one transaction. `created` is false when this payment
// was already saved. Null when another appointment uses the slot; the lead is kept, so the team can
// contact them. A lead is matched by the last 10 digits of the phone number.
export async function saveAppointment(booking: BookingInput, paymentId: string, blockMinutes: number): Promise<{ id: string; created: boolean } | null> {
  const sql = db();
  const { name, email, phone, service, date, time } = booking;
  const [, , , added, found] = await sql.transaction([
    sql`select pg_advisory_xact_lock(${BOOKING_LOCK})`,
    sql`
      insert into er_leads (name, phone, email) select ${name}::text, ${formatPhone(phone)}::text, ${email}::text
      where not exists (select 1 from er_leads where right(regexp_replace(phone, '\\D', '', 'g'), 10) = ${phone}::text)`,
    sql`update er_leads set email = ${email} where email is null and right(regexp_replace(phone, '\\D', '', 'g'), 10) = ${phone}`,
    sql`
      insert into er_appointments (lead_id, date, time, service, status, payment_id, payment_status, paid_at)
      select id, ${date}::date, ${time}::time, ${service}::text, 'upcoming', ${paymentId}::text, 'paid', now() from (
        select id from er_leads where right(regexp_replace(phone, '\\D', '', 'g'), 10) = ${phone}::text
        order by created_at limit 1
      ) lead
      where not exists (
        select 1 from er_appointments where date = ${date}::date and status <> 'cancelled'
          and abs(extract(epoch from time - ${time}::time)) < ${blockMinutes * 60}::int
      )
      on conflict (payment_id) do nothing
      returning id`,
    sql`select id from er_appointments where payment_id = ${paymentId}`,
  ]);
  if (found.length === 0) return null;
  return { id: String(found[0].id), created: added.length > 0 };
}
