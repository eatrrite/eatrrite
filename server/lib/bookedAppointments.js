import { fullerName, isSamePerson } from "../utils/personName";
import { pool } from "./db";

// What the questionnaire step needs to know about an appointment, or null when it is unknown or cancelled
export async function getBookedAppointment(id) {
  const { rows } = await pool.query(
    `SELECT a.service, a.date, to_char(a.time, 'HH24:MI') AS time, a.meet_link AS "meetLink",
       jsonb_array_length(a.questionnaire) > 0 AS answered, l.name AS "leadName",
       EXISTS (SELECT 1 FROM er_appointments WHERE lead_id = l.id AND id <> a.id) AS "hasOtherAppointments"
     FROM er_appointments a JOIN er_leads l ON l.id = a.lead_id WHERE a.id = $1 AND a.status <> 'cancelled'`,
    [id],
  );
  return rows[0] ?? null;
}

// The name to save on the lead, or null to leave the lead alone: it has other appointments and the
// questionnaire names someone else, so changing it would put the wrong person on those appointments
function nameForLead({ leadName, hasOtherAppointments }, name) {
  if (!hasOtherAppointments) return name;
  return isSamePerson(leadName, name) ? fullerName(leadName, name) : null;
}

// Saves the answers and the Meet link on the appointment, and the name, age and gender on the lead, in one
// statement. False when they were already submitted: the first answers stay, even when two submits arrive
// at the same moment
export async function saveAnswers(id, booking, { name, age, gender, answers }, meetLink) {
  const { rows } = await pool.query(
    `WITH saved AS (
       UPDATE er_appointments SET questionnaire = $1, meet_link = $2
       WHERE id = $3 AND status <> 'cancelled' AND (jsonb_array_length(questionnaire) = 0 OR meet_link IS NULL)
       RETURNING lead_id
     )
     UPDATE er_leads SET name = COALESCE($4, name),
       age = CASE WHEN $4::text IS NULL THEN age ELSE $5 END,
       gender = CASE WHEN $4::text IS NULL THEN gender ELSE $6 END
     WHERE id = (SELECT lead_id FROM saved)
     RETURNING id`,
    [JSON.stringify(answers), meetLink, id, nameForLead(booking, name), age, gender],
  );
  return rows.length > 0;
}
