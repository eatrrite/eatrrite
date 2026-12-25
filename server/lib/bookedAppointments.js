import { pool } from "./db";

// What the questionnaire step needs to know about an appointment, or null when it is unknown or cancelled
export async function getBookedAppointment(id) {
  const { rows } = await pool.query(
    `SELECT service, date, to_char(time, 'HH24:MI') AS time, meet_link AS "meetLink",
       jsonb_array_length(questionnaire) > 0 AS answered
     FROM er_appointments WHERE id = $1 AND status <> 'cancelled'`,
    [id],
  );
  return rows[0] ?? null;
}

// Saves the answers and the Meet link on the appointment, and the name, age and gender on the lead, in one
// statement. False when they were already submitted: the first answers stay, even when two submits arrive
// at the same moment
export async function saveAnswers(id, { name, age, gender, answers }, meetLink) {
  const { rows } = await pool.query(
    `WITH saved AS (
       UPDATE er_appointments SET questionnaire = $1, meet_link = $2
       WHERE id = $3 AND status <> 'cancelled' AND (jsonb_array_length(questionnaire) = 0 OR meet_link IS NULL)
       RETURNING lead_id
     )
     UPDATE er_leads SET name = $4, age = $5, gender = $6 WHERE id = (SELECT lead_id FROM saved)
     RETURNING id`,
    [JSON.stringify(answers), meetLink, id, name, age, gender],
  );
  return rows.length > 0;
}
