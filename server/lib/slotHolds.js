import { addDays, todayIst } from "../utils/dateTime";
import { getBookingSettings, getScheduleDays } from "./bookingConfig";
import { pool } from "./db";

// Every step that takes a slot waits for this database lock first, so two visitors can never pass
// the "is it free?" check at the same moment
export const BOOKING_LOCK = 7301;

// Slots in use from today to the end of the booking window: appointments and holds that still run
async function getTakenSlots(daysAhead) {
  const today = todayIst();
  const { rows } = await pool.query(
    `SELECT date, to_char(time, 'HH24:MI') AS time FROM er_appointments
     WHERE status <> 'cancelled' AND date BETWEEN $1 AND $2
     UNION ALL
     SELECT date, to_char(time, 'HH24:MI') AS time FROM er_slot_holds
     WHERE expires_at > now() AND date BETWEEN $1 AND $2`,
    [today, addDays(today, daysAhead)],
  );
  return rows;
}

// Start times the admin hid, from today on
async function getHiddenSlots() {
  const { rows } = await pool.query(
    "SELECT date, to_char(time, 'HH24:MI') AS time FROM er_hidden_slots WHERE date >= $1",
    [todayIst()],
  );
  return rows;
}

// Everything the slot rules in utils/slots.js need
export async function getSlotSource() {
  const [days, settings] = await Promise.all([getScheduleDays(), getBookingSettings()]);
  const [taken, hidden] = await Promise.all([getTakenSlots(settings.bookingDaysAhead), getHiddenSlots()]);
  return { days, settings, taken, hidden };
}

// Holds the slot while the customer pays, and returns the hold's id. Null when a booking or another
// hold already uses it
export async function createHold({ date, time }, { holdMinutes, blockMinutes }) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock($1)", [BOOKING_LOCK]);
    // Old holds contain customer details, so they go after a week
    await client.query("DELETE FROM er_slot_holds WHERE expires_at < now() - interval '7 days'");
    const { rows } = await client.query(
      `INSERT INTO er_slot_holds (date, time, expires_at)
       SELECT $1::date, $2::time, now() + make_interval(mins => $3)
       WHERE NOT EXISTS (
         SELECT 1 FROM er_appointments WHERE date = $1::date AND status <> 'cancelled'
           AND abs(extract(epoch FROM time - $2::time)) < $4 * 60
       ) AND NOT EXISTS (
         SELECT 1 FROM er_slot_holds WHERE date = $1::date AND expires_at > now()
           AND abs(extract(epoch FROM time - $2::time)) < $4 * 60
       )
       RETURNING id`,
      [date, time, holdMinutes, blockMinutes],
    );
    await client.query("COMMIT");
    return rows[0]?.id ?? null;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// Keeps the Razorpay order and the customer's details with the hold. Paying confirms this booking
export async function attachOrder(holdId, orderId, booking) {
  await pool.query("UPDATE er_slot_holds SET order_id = $1, booking = $2 WHERE id = $3", [orderId, booking, holdId]);
}

// The booking a Razorpay order pays for, or null. Found even after the hold was released or ran out,
// because a payment can finish late
export async function getBookingForOrder(orderId) {
  const { rows } = await pool.query("SELECT booking FROM er_slot_holds WHERE order_id = $1", [orderId]);
  return rows[0]?.booking ?? null;
}

// Frees the slot at once. The row stays for a late payment
export async function releaseHold(id) {
  await pool.query("UPDATE er_slot_holds SET expires_at = now() WHERE id = $1 AND expires_at > now()", [id]);
}

// Removes an order's hold once its payment is dealt with. True for the first call only
export async function deleteHold(orderId) {
  const { rows } = await pool.query("DELETE FROM er_slot_holds WHERE order_id = $1 RETURNING id", [orderId]);
  return rows.length > 0;
}
