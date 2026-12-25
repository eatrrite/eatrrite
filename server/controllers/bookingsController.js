import { randomUUID } from "node:crypto";

import { getBookedAppointment, saveAnswers } from "../lib/bookedAppointments";
import { getBookingSettings, getQuestions, getScheduleDays, getServices } from "../lib/bookingConfig";
import { pool } from "../lib/db";
import { createMeetLink } from "../lib/meetLink";
import { createOrder } from "../lib/razorpay";
import { attachOrder, createHold, getSlotSource, releaseHold } from "../lib/slotHolds";
import { sendQuestionnaireDoneMessages } from "../messages/booking/bookingEvents";
import { checkQuestionnaire } from "../utils/questionnaire";
import { openDays, SLOT_TAKEN, slotError } from "../utils/slots";
import { isUuid } from "../utils/validate";
import { validateBooking } from "../utils/validateBooking";

const NOT_FOUND = "We could not find this booking.";

// The booking rules, weekly hours, services and questions
export async function getConfig(_req, res) {
  const [settings, days, services, questions] = await Promise.all([
    getBookingSettings(),
    getScheduleDays(),
    getServices(),
    getQuestions(),
  ]);
  res.json({ settings, days, services, questions });
}

// The open start times of every day a customer can book, by date
export async function getSlots(_req, res) {
  res.json(openDays(await getSlotSource()));
}

// Check the slot, hold it, and create the Razorpay order for the fee in our database
export async function startBooking(req, res) {
  const { ok, error, data: booking } = validateBooking(req.body, await getServices());
  if (!ok) return res.status(400).json({ error });

  const source = await getSlotSource();
  const problem = slotError(booking, source);
  if (problem) return res.status(problem.code === "taken" ? 409 : 400).json({ error: problem.message });

  const { settings } = source;
  const holdId = await createHold(booking, settings);
  if (!holdId) return res.status(409).json({ error: SLOT_TAKEN });

  try {
    const order = await createOrder(settings.feeRupees, `er_${randomUUID().slice(0, 12)}`);
    await attachOrder(holdId, order.id, booking);
    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      holdId,
      holdMinutes: settings.holdMinutes,
    });
  } catch (error) {
    // No payment can happen, so the slot is free again
    console.error("Start booking failed:", error.message);
    await releaseHold(holdId);
    res.status(500).json({ error: "We could not start the payment. Please try again." });
  }
}

// Free the held slot when the customer closes the payment, or it fails
export async function releaseBooking(req, res) {
  const { holdId } = req.body;
  if (!isUuid(holdId)) return res.status(400).json({ error: "Unknown hold." });
  await releaseHold(holdId);
  res.json({ success: true });
}

// One booking, for the confirmation page. The Meet link shows only after the questionnaire
export async function getBooking(req, res) {
  if (!isUuid(req.params.id)) return res.status(404).json({ error: NOT_FOUND });

  const { rows } = await pool.query(
    `SELECT a.id, l.name, l.phone, l.age, l.gender, a.service, a.date, to_char(a.time, 'HH24:MI') AS time,
       CASE WHEN jsonb_array_length(a.questionnaire) > 0 THEN a.meet_link END AS "meetLink",
       a.payment_status = 'paid' AS paid
     FROM er_appointments a JOIN er_leads l ON l.id = a.lead_id
     WHERE a.id = $1 AND a.status <> 'cancelled'`,
    [req.params.id],
  );
  if (!rows.length) return res.status(404).json({ error: NOT_FOUND });
  res.json(rows[0]);
}

// The questionnaire, sent by the customer after paying. Makes the Meet link and saves both. If the link
// cannot be made nothing is saved, so the customer can submit again
export async function submitQuestionnaire(req, res) {
  const { id } = req.params;
  const booking = isUuid(id) ? await getBookedAppointment(id) : null;
  if (!booking) return res.status(404).json({ error: NOT_FOUND });
  if (booking.answered && booking.meetLink) return res.json({ meetLink: booking.meetLink });

  const { ok, error, data: profile } = checkQuestionnaire(req.body, await getQuestions());
  if (!ok) return res.status(400).json({ error });

  // The admin may have made the Meet link already: keep it
  let { meetLink } = booking;
  try {
    const { meetingMinutes } = await getBookingSettings();
    meetLink ??= await createMeetLink({ ...booking, appointmentId: id, name: profile.name, minutes: meetingMinutes });
  } catch (error) {
    console.error("Meet link failed:", error.message);
    return res.status(500).json({ error: "We could not create your Google Meet link. Please submit again in a moment." });
  }

  const isFirstSubmit = await saveAnswers(id, booking, profile, meetLink);
  if (!isFirstSubmit) {
    const saved = await getBookedAppointment(id);
    return res.json({ meetLink: saved?.meetLink ?? meetLink });
  }
  res.json({ meetLink });
  sendQuestionnaireDoneMessages(id).catch((error) => console.error("Booking messages failed:", error.message));
}
