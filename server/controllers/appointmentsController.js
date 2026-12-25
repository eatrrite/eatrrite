import { randomUUID } from "node:crypto";

import { getBookingSettings } from "../lib/bookingConfig";
import { pool } from "../lib/db";
import { createMeetLink as askForMeetLink } from "../lib/meetLink";
import { saveAppointment } from "../lib/saveAppointment";
import { PAYMENT_STATUSES } from "../utils/checkAppointment";
import { cleanIds } from "../utils/cleanIds";
import { isUuid } from "../utils/validate";

const NOT_FOUND = "This appointment could not be found.";

// Get all appointments, latest date first. The questionnaire answers are health details, so the list
// says only whether there are any
export async function getAppointments(_req, res) {
  const { rows } = await pool.query(
    `SELECT a.id, a.lead_id AS "leadId", l.name AS "leadName", a.date, to_char(a.time, 'HH24:MI') AS time,
       a.service, a.status, a.notes, a.meet_link AS "meetLink", a.payment_id AS "paymentId",
       a.payment_status AS "paymentStatus", a.paid_at AS "paidAt", jsonb_array_length(a.questionnaire) > 0 AS answered,
       a.created_at AS "createdAt", a.updated_at AS "updatedAt"
     FROM er_appointments a JOIN er_leads l ON l.id = a.lead_id
     ORDER BY a.date DESC, a.time DESC`,
  );
  res.json(rows);
}

// Create an appointment
export async function createAppointment(req, res) {
  const { id, error } = await saveAppointment(req.body);
  if (error) return res.status(400).json({ error });
  res.status(201).json({ id });
}

// Update an appointment
export async function updateAppointment(req, res) {
  const { rows } = await pool.query("SELECT id FROM er_appointments WHERE id::text = $1", [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: NOT_FOUND });

  const { id, error } = await saveAppointment(req.body, req.params.id);
  if (error) return res.status(400).json({ error });
  res.json({ id });
}

// Mark appointments as completed. Cancelled ones stay cancelled: someone else may have their slot
export async function completeAppointments(req, res) {
  const { ids, error } = cleanIds(req.body.ids);
  if (error) return res.status(400).json({ error });

  await pool.query(
    `UPDATE er_appointments SET status = 'completed'
     WHERE id = ANY($1::uuid[]) AND status IN ('upcoming', 'not-attended')`,
    [ids],
  );
  res.json({ success: true });
}

// Mark an appointment as paid, due or refunded. paid_at keeps the first time it was paid
export async function updatePayment(req, res) {
  const { id } = req.params;
  const { status } = req.body;
  if (!PAYMENT_STATUSES.includes(status)) return res.status(400).json({ error: "Unknown payment status." });
  if (!isUuid(id)) return res.status(404).json({ error: NOT_FOUND });

  const { rows } = await pool.query(
    `UPDATE er_appointments SET payment_status = $1,
       paid_at = CASE WHEN $1 = 'due' THEN NULL ELSE COALESCE(paid_at, now()) END
     WHERE id = $2 RETURNING id`,
    [status, id],
  );
  if (!rows.length) return res.status(404).json({ error: NOT_FOUND });
  res.json({ success: true });
}

// Delete appointments
export async function deleteAppointments(req, res) {
  const { ids, error } = cleanIds(req.body.ids);
  if (error) return res.status(400).json({ error });

  await pool.query("DELETE FROM er_appointments WHERE id = ANY($1::uuid[])", [ids]);
  res.json({ success: true });
}

// Create a Google Meet link, or replace the old one. The appointment's id becomes the calendar event's id,
// so a double click never makes two events. A replacement needs a new id
export async function createMeetLink(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) return res.status(404).json({ error: NOT_FOUND });
  const { rows } = await pool.query(
    `SELECT l.name, a.service, a.date, to_char(a.time, 'HH24:MI') AS time, a.meet_link AS "oldLink"
     FROM er_appointments a JOIN er_leads l ON l.id = a.lead_id WHERE a.id = $1`,
    [id],
  );
  if (!rows.length) return res.status(404).json({ error: NOT_FOUND });

  const { oldLink, ...details } = rows[0];
  const { meetingMinutes } = await getBookingSettings();
  try {
    const appointmentId = oldLink ? randomUUID() : id;
    const meetLink = await askForMeetLink({ ...details, appointmentId, minutes: meetingMinutes });
    await pool.query("UPDATE er_appointments SET meet_link = $1 WHERE id = $2", [meetLink, id]);
    res.json({ meetLink });
  } catch (error) {
    console.error("Google Meet link failed:", error.message);
    res.status(502).json({ error: "Could not create the Google Meet link. Please try again." });
  }
}
