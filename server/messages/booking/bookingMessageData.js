import { adminAppointmentPath, confirmedPath } from "../../constants/pagePaths";
import { getBookingSettings } from "../../lib/bookingConfig";
import { SITE_URL } from "../../lib/clientOrigins";
import { pool } from "../../lib/db";
import { formatDate, formatLongDate, formatTime } from "../../utils/dateTime";

// Everything an email or WhatsApp message about this appointment needs, or null when the
// appointment does not exist. One query, shared by both channels.
export async function bookingMessageData(appointmentId) {
  const { rows } = await pool.query(
    `SELECT l.name, l.email, l.phone, a.service, a.meet_link, a.payment_id, a.date, to_char(a.time, 'HH24:MI') AS time
     FROM er_appointments a JOIN er_leads l ON l.id = a.lead_id WHERE a.id = $1`,
    [appointmentId],
  );
  const row = rows[0];
  if (!row) {
    console.warn(`Message skipped (appointment not found): ${appointmentId}`);
    return null;
  }

  const { meetingMinutes } = await getBookingSettings();
  return {
    appointmentId,
    name: row.name,
    email: row.email ?? "",
    phone: row.phone,
    service: row.service,
    longDate: formatLongDate(row.date),
    shortDate: formatDate(row.date),
    time: formatTime(row.time),
    meetingMinutes,
    meetLink: row.meet_link ?? "",
    paymentId: row.payment_id ?? "",
    questionnaireUrl: `${SITE_URL}${confirmedPath(appointmentId)}`,
    adminAppointmentUrl: `${SITE_URL}${adminAppointmentPath(appointmentId)}`,
  };
}
