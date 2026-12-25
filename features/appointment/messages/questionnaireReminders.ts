import "server-only";
import { REMINDER_HOURS, WHATSAPP_REMINDER_HOURS } from "@/constants/messages";
import { sendReminderEmail } from "@/features/appointment/messages/bookingEmails";
import { bookingMessageData } from "@/features/appointment/messages/bookingMessageData";
import { sendReminderWhatsApp } from "@/features/appointment/messages/bookingWhatsApp";
import { db } from "@/services/database";

const STOP_AFTER_HOURS = 48;

type Pending = { id: string; hours_since: number; reminders_sent: number[] };

// The first reminder hour that has passed and was not sent yet, or null.
const nextReminder = (hoursSince: number, sent: number[]) =>
  REMINDER_HOURS.find((hour) => hoursSince >= hour && !sent.includes(hour)) ?? null;

// Paid, upcoming appointments whose questionnaire is still empty, paid in the last 48 hours.
async function pendingAppointments(): Promise<Pending[]> {
  const rows = await db()`
    select a.id, extract(epoch from now() - a.paid_at) / 3600 as hours_since, a.reminders_sent
    from er_appointments a join er_leads l on l.id = a.lead_id
    where a.payment_id is not null and a.status = 'upcoming' and jsonb_array_length(a.questionnaire) = 0
      and l.email is not null and a.paid_at > now() - make_interval(hours => ${STOP_AFTER_HOURS})`;
  return rows as Pending[];
}

// Email at every reminder hour; WhatsApp only at WHATSAPP_REMINDER_HOURS, so a customer is not
// messaged seven times. False when nothing went out, so the hour is tried again on the next run.
async function sendReminder(appointmentId: string, hour: number): Promise<boolean> {
  const data = await bookingMessageData(appointmentId);
  if (!data) return false;
  const emailSent = await sendReminderEmail(data);
  if (!WHATSAPP_REMINDER_HOURS.includes(hour)) return emailSent;
  const whatsAppSent = await sendReminderWhatsApp(data);
  return emailSent || whatsAppSent;
}

// Sends at most one reminder per appointment per run and records its hour once either channel
// sent it, so neither channel repeats it.
export async function runQuestionnaireReminders(): Promise<{ checked: number; sent: number }> {
  const rows = await pendingAppointments();
  let sent = 0;
  for (const row of rows) {
    const hour = nextReminder(Number(row.hours_since), row.reminders_sent ?? []);
    if (hour === null) continue;
    if (!(await sendReminder(row.id, hour))) continue;
    await db()`update er_appointments set reminders_sent = array_append(reminders_sent, ${hour}::int) where id = ${row.id}`;
    sent += 1;
  }
  return { checked: rows.length, sent };
}
