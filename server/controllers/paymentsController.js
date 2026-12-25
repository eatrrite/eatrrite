import { getBookingSettings } from "../lib/bookingConfig";
import { getAppointmentForPayment, savePaidAppointment } from "../lib/paidAppointments";
import { isValidPaymentSignature, isValidWebhookSignature } from "../lib/razorpay";
import { deleteHold, getBookingForOrder } from "../lib/slotHolds";
import { sendBookingConfirmedMessages } from "../messages/booking/bookingEvents";
import { sendPaidNotBookedEmail } from "../messages/booking/teamBookingEmails";
import { cleanText } from "../utils/validate";

// These events mean the money was received. Others, such as payment.failed, are ignored
const PAID_EVENTS = ["payment.captured", "order.paid"];

const NOT_SAVED = "Your payment was received, but we could not save the booking. Please contact us.";

const logMessageError = (error) => console.error("Booking messages failed:", error.message);

// Turns a verified payment into an appointment. The page and the webhook both call this, in any order and
// more than once: only the call that creates the appointment sends the messages, without waiting for them.
// The booking comes from our database, never from the browser
async function confirmPaidBooking(orderId, paymentId) {
  const booking = await getBookingForOrder(orderId);
  if (!booking) {
    const existing = await getAppointmentForPayment(paymentId);
    if (existing) return { status: "confirmed", appointmentId: existing };
    console.error(`Payment ${paymentId} has no booking (order ${orderId})`);
    return { status: "unknown-order" };
  }

  const { blockMinutes } = await getBookingSettings();
  const saved = await savePaidAppointment(booking, paymentId, blockMinutes);
  const isFirstTime = await deleteHold(orderId);
  if (!saved) {
    console.error(`Payment ${paymentId} was received, but its slot is taken`);
    if (isFirstTime) sendPaidNotBookedEmail(booking, paymentId).catch(logMessageError);
    return { status: "taken" };
  }
  if (saved.created) sendBookingConfirmedMessages(saved.id).catch(logMessageError);
  return { status: "confirmed", appointmentId: saved.id };
}

// The customer paid: check Razorpay's signature, then save the booking. Safe to call twice
export async function verifyPayment(req, res) {
  const orderId = cleanText(req.body.razorpay_order_id);
  const paymentId = cleanText(req.body.razorpay_payment_id);
  const signature = cleanText(req.body.razorpay_signature);
  if (!orderId || !paymentId || !signature) return res.status(400).json({ error: "Payment details are incomplete." });

  // The customer has paid, so an error here must say so instead of the usual "try again"
  try {
    if (!isValidPaymentSignature(orderId, paymentId, signature)) {
      return res.status(400).json({ error: "Payment could not be verified." });
    }
    const { status, appointmentId } = await confirmPaidBooking(orderId, paymentId);
    if (status === "confirmed") return res.json({ appointmentId });
    if (status === "taken") {
      return res.status(409).json({ error: "Your payment went through, but this slot was taken. Please contact us to rebook." });
    }
  } catch (error) {
    console.error(`Could not save the booking for payment ${paymentId}:`, error.message);
  }
  res.status(500).json({ error: NOT_SAVED });
}

// Razorpay calls this, so a paid booking is saved even when the customer closed the tab too early.
// After an error it sends the event again, which is safe
export async function handleWebhook(req, res) {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) return res.status(503).json({ error: "Webhook is not set up." });
  if (!isValidWebhookSignature(req.rawBody ?? "", req.get("x-razorpay-signature") ?? "")) {
    return res.status(400).json({ error: "Invalid signature." });
  }

  const { event = "unknown", payload } = req.body;
  const payment = payload?.payment?.entity;
  if (!PAID_EVENTS.includes(event) || !payment?.id || !payment.order_id) return res.json({ ok: true, ignored: event });
  const { status } = await confirmPaidBooking(payment.order_id, payment.id);
  res.json({ ok: true, status });
}
