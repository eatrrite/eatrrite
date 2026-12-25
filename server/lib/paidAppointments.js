import { pool } from "./db";
import { BOOKING_LOCK } from "./slotHolds";

// The appointment a Razorpay payment already made, or null
export async function getAppointmentForPayment(paymentId) {
  const { rows } = await pool.query("SELECT id FROM er_appointments WHERE payment_id = $1", [paymentId]);
  return rows[0]?.id ?? null;
}

// Saves the customer as a lead, unless a lead has this mobile number already. Leads are matched by the
// last 10 digits, because the admin may type a number with spaces or +91. A known lead gets the email typed
// in this booking, because every message goes to the email on the lead
async function saveLead(client, { name, email, phone }) {
  const { rows } = await client.query(
    `SELECT id FROM er_leads WHERE right(regexp_replace(phone, '\\D', '', 'g'), 10) = $1 ORDER BY created_at LIMIT 1`,
    [phone],
  );
  if (rows.length) {
    await client.query("UPDATE er_leads SET email = $1 WHERE id = $2", [email, rows[0].id]);
    return rows[0].id;
  }

  const added = await client.query("INSERT INTO er_leads (name, phone, email) VALUES ($1, $2, $3) RETURNING id", [
    name,
    `${phone.slice(0, 5)} ${phone.slice(5)}`,
    email,
  ]);
  return added.rows[0].id;
}

// Saves the appointment, or returns null when another one uses the slot
async function insertAppointment(client, leadId, { date, time, service }, paymentId, blockMinutes) {
  const { rows } = await client.query(
    `INSERT INTO er_appointments (lead_id, date, time, service, status, payment_id, payment_status, paid_at)
     SELECT $1::uuid, $2::date, $3::time, $4, 'upcoming', $5, 'paid', now()
     WHERE NOT EXISTS (
       SELECT 1 FROM er_appointments WHERE date = $2::date AND status <> 'cancelled'
         AND abs(extract(epoch FROM time - $3::time)) < $6 * 60
     )
     RETURNING id`,
    [leadId, date, time, service, paymentId, blockMinutes],
  );
  return rows[0]?.id ?? null;
}

// Saves the lead and the paid appointment together. `created` is false when this payment was already
// saved. Null when the slot is taken: the lead is still kept, so the team can contact them
export async function savePaidAppointment(booking, paymentId, blockMinutes) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock($1)", [BOOKING_LOCK]);
    const existing = await client.query("SELECT id FROM er_appointments WHERE payment_id = $1", [paymentId]);
    if (existing.rows.length) {
      await client.query("COMMIT");
      return { id: existing.rows[0].id, created: false };
    }

    const leadId = await saveLead(client, booking);
    const id = await insertAppointment(client, leadId, booking, paymentId, blockMinutes);
    await client.query("COMMIT");
    return id && { id, created: true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
