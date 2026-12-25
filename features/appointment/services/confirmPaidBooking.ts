import "server-only";
import { after } from "next/server";
import { sendPaidNotBookedEmail, sendQuestionnaireEmail } from "@/features/appointment/messages/bookingEmails";
import { sendBookingConfirmedWhatsApp } from "@/features/appointment/messages/bookingWhatsApp";
import { getBookingSettings } from "@/features/appointment/services/bookingConfig";
import { bookingForOrder, deleteHold } from "@/features/appointment/services/bookingDb";
import { appointmentForPayment, saveAppointment } from "@/features/appointment/services/paidAppointment";

/** "taken": paid, but someone else has the slot. "unknown-order": this site did not create the order. */
type PaidBooking = { status: "confirmed"; appointmentId: string } | { status: "taken" } | { status: "unknown-order" };

// Turns a verified payment into an appointment. The page and the Razorpay webhook both call this,
// in any order and more than once: only the call that creates the appointment sends the messages.
// The booking comes from our own database (saved with the order), never from the browser.
export async function confirmPaidBooking(orderId: string, paymentId: string): Promise<PaidBooking> {
  const booking = await bookingForOrder(orderId);
  if (!booking) {
    const existing = await appointmentForPayment(paymentId);
    if (existing) return { status: "confirmed", appointmentId: existing };
    console.error(`Payment ${paymentId} has no booking (order ${orderId})`);
    return { status: "unknown-order" };
  }

  const { blockMinutes } = await getBookingSettings();
  const saved = await saveAppointment(booking, paymentId, blockMinutes);
  const firstTime = await deleteHold(orderId);
  if (!saved) {
    console.error(`Payment ${paymentId} was received, but its slot is taken`);
    if (firstTime) after(() => sendPaidNotBookedEmail(booking, paymentId));
    return { status: "taken" };
  }
  if (saved.created) {
    after(() => sendQuestionnaireEmail(saved.id));
    after(() => sendBookingConfirmedWhatsApp(saved.id));
  }
  return { status: "confirmed", appointmentId: saved.id };
}
