import "server-only";
import type { QuestionnaireAnswers } from "@/features/appointment/types/questionnaire";
import type { LeadGender } from "@/types/lead";
import { db } from "@/services/database";

/** What the confirmation page shows. */
export type ConfirmedBooking = {
  id: string;
  name: string;
  phone: string;
  age?: number;
  gender?: LeadGender;
  service: string;
  date: string;
  time: string;
  /** Present once the questionnaire is submitted. */
  meetLink?: string;
  /** The fee is paid (payment_status 'paid'); false while due or after a refund. */
  paid: boolean;
};

export async function getConfirmedBooking(id: string): Promise<ConfirmedBooking | null> {
  const [row] = await db()`
    select a.id, l.name, l.phone, l.age, l.gender, a.service, a.payment_status = 'paid' as paid,
      to_char(a.date, 'YYYY-MM-DD') as date, to_char(a.time, 'HH24:MI') as time,
      case when jsonb_array_length(a.questionnaire) > 0 then a.meet_link end as meet_link
    from er_appointments a join er_leads l on l.id = a.lead_id
    where a.id = ${id} and a.status <> 'cancelled'`;
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    age: row.age ?? undefined,
    gender: row.gender ?? undefined,
    service: row.service,
    date: row.date,
    time: row.time,
    meetLink: row.meet_link ?? undefined,
    paid: row.paid,
  };
}

/** One questionnaire, checked and ready to save. */
type QuestionnaireRow = { name: string; age: number; gender: LeadGender; answers: QuestionnaireAnswers; meetLink: string };

// Saves the answers and the Meet link on the appointment, and the name, age and gender on the
// lead, in one statement. False when the questionnaire was already submitted: the first answers
// stay, even when two submits arrive at the same moment.
export async function saveAnswers(appointmentId: string, row: QuestionnaireRow): Promise<boolean> {
  const rows = await db()`
    with saved as (
      update er_appointments set questionnaire = ${JSON.stringify(row.answers)}::jsonb, meet_link = ${row.meetLink}
      where id = ${appointmentId} and status <> 'cancelled' and (jsonb_array_length(questionnaire) = 0 or meet_link is null)
      returning lead_id
    )
    update er_leads set name = ${row.name}, age = ${row.age}, gender = ${row.gender}
    where id = (select lead_id from saved)
    returning id`;
  return rows.length > 0;
}

/** What submitting the questionnaire needs to know about the appointment. */
type BookedSlot = { service: string; date: string; time: string; meetLink: string; answered: boolean };

export async function getBookedSlot(appointmentId: string): Promise<BookedSlot | null> {
  const [row] = await db()`
    select service, to_char(date, 'YYYY-MM-DD') as date, to_char(time, 'HH24:MI') as time,
      coalesce(meet_link, '') as "meetLink", jsonb_array_length(questionnaire) > 0 as answered
    from er_appointments where id = ${appointmentId} and status <> 'cancelled'`;
  return row ? (row as BookedSlot) : null;
}
