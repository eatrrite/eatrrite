import { appointmentTimeError } from "../utils/appointmentSlots";
import { appointmentMistake } from "../utils/checkAppointment";
import { cleanText } from "../utils/validate";
import { getBookingSettings, getScheduleDays, getServices } from "./bookingConfig";
import { BOOKING_LOCK } from "./slotHolds";
import { pool } from "./db";

// What is wrong with the form or its time, or null. Reads the appointments of that day and the one being edited
async function findMistake(client, input, id, { days, settings, services }) {
  const { rows: appointments } = await client.query(
    `SELECT id, date, to_char(time, 'HH24:MI') AS time, service, status
     FROM er_appointments WHERE date::text = $1 OR id = $2`,
    [cleanText(input.date), id],
  );
  const original = appointments.find((item) => item.id === id);
  // A renamed service stays valid on the appointments that already have it
  const allowedServices = original ? [...services, original.service] : services;
  return (
    appointmentMistake(input, allowedServices) ?? appointmentTimeError(input, { days, settings }, appointments, original)
  );
}

async function insertAppointment(client, values) {
  const { rows } = await client.query(
    `INSERT INTO er_appointments (lead_id, date, time, service, status, notes, payment_status, paid_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, CASE WHEN $7 = 'due' THEN NULL ELSE now() END) RETURNING id`,
    values,
  );
  return rows[0].id;
}

// The Meet link was made in the old lead's name, so it goes when the lead changes. paid_at is set when first
// paid, kept while paid or refunded, and cleared when marked due
async function changeAppointment(client, values, id) {
  await client.query(
    `UPDATE er_appointments SET meet_link = CASE WHEN lead_id = $1 THEN meet_link END,
       lead_id = $1, date = $2, time = $3, service = $4, status = $5, notes = $6, payment_status = $7,
       paid_at = CASE WHEN $7 = 'due' THEN NULL ELSE COALESCE(paid_at, now()) END
     WHERE id = $8`,
    [...values, id],
  );
  return id;
}

// Adds an appointment, or changes the one with this id. Gives { id }, or { error } when the form is wrong or
// the time is taken. The lock makes two people saving the same slot wait for each other
export async function saveAppointment(input, id = null) {
  const [days, settings, services] = await Promise.all([getScheduleDays(), getBookingSettings(), getServices()]);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock($1)", [BOOKING_LOCK]);
    const error = await findMistake(client, input, id, { days, settings, services });
    if (error) {
      await client.query("ROLLBACK");
      return { error };
    }

    const { leadId, date, time, service, status, notes, paymentStatus } = input;
    const values = [leadId, date, time, service, status, cleanText(notes) || null, paymentStatus];
    const savedId = id ? await changeAppointment(client, values, id) : await insertAppointment(client, values);
    await client.query("COMMIT");
    return { id: savedId };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
