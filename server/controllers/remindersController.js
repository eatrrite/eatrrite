import { REMINDER_HOURS, WHATSAPP_REMINDER_HOURS } from "../constants/messages";
import { pool } from "../lib/db";
import { sendReminderEmail } from "../messages/booking/bookingEmails";
import { bookingMessageData } from "../messages/booking/bookingMessageData";
import { sendReminderWhatsApp } from "../messages/booking/bookingWhatsApp";
import { isSameSecret } from "../utils/isSameSecret";

const STOP_AFTER_HOURS = 48;

// Email at every reminder hour; WhatsApp only at a few, so a customer is not messaged seven times.
// False when nothing went out, so the next run tries this hour again
async function sendReminder(appointmentId, hour) {
  const data = await bookingMessageData(appointmentId);
  if (!data) return false;
  const emailSent = await sendReminderEmail(data);
  if (!WHATSAPP_REMINDER_HOURS.includes(hour)) return emailSent;
  const whatsAppSent = await sendReminderWhatsApp(data);
  return emailSent || whatsAppSent;
}

// Remind customers who paid but did not fill in the questionnaire, at most once per appointment per run.
// The cron job sends "Authorization: Bearer <CRON_SECRET>"
export async function sendQuestionnaireReminders(req, res) {
  const secret = process.env.CRON_SECRET;
  const given = (req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
  if (!secret || !isSameSecret(given, secret)) return res.status(403).json({ error: "Forbidden" });

  const { rows } = await pool.query(
    `SELECT a.id, extract(epoch FROM now() - a.paid_at)::int / 3600 AS "hoursSincePaid", a.reminders_sent AS "remindersSent"
     FROM er_appointments a JOIN er_leads l ON l.id = a.lead_id
     WHERE a.payment_id IS NOT NULL AND a.status = 'upcoming' AND jsonb_array_length(a.questionnaire) = 0
       AND l.email IS NOT NULL AND a.paid_at > now() - make_interval(hours => $1)`,
    [STOP_AFTER_HOURS],
  );

  let sent = 0;
  for (const { id, hoursSincePaid, remindersSent } of rows) {
    // The first reminder hour that has passed and was not sent yet
    const hour = REMINDER_HOURS.find((item) => hoursSincePaid >= item && !remindersSent.includes(item));
    if (!hour || !(await sendReminder(id, hour))) continue;
    await pool.query("UPDATE er_appointments SET reminders_sent = array_append(reminders_sent, $1) WHERE id = $2", [hour, id]);
    sent += 1;
  }
  res.json({ checked: rows.length, sent });
}
