import { sendMeetLinkEmail, sendQuestionnaireEmail } from "./bookingEmails";
import { bookingMessageData } from "./bookingMessageData";
import { sendAdminBookingWhatsApp, sendBookingConfirmedWhatsApp, sendMeetLinkWhatsApp } from "./bookingWhatsApp";
import { sendAdminBookingEmail } from "./teamBookingEmails";
import { sendAll } from "../../utils/sendAll";

// Every message a booking event sends, on both channels. Do not await these before answering:
// the customer never waits for them.

// The payment is confirmed: the customer gets the questionnaire link.
export async function sendBookingConfirmedMessages(appointmentId) {
  const data = await bookingMessageData(appointmentId);
  if (!data) return;
  await sendAll([sendQuestionnaireEmail(data), sendBookingConfirmedWhatsApp(data)]);
}

// The questionnaire is in: the customer gets the Meet link and the team gets the booking.
export async function sendQuestionnaireDoneMessages(appointmentId) {
  const data = await bookingMessageData(appointmentId);
  if (!data) return;
  await sendAll([sendMeetLinkEmail(data), sendMeetLinkWhatsApp(data), sendAdminBookingEmail(data), sendAdminBookingWhatsApp(data)]);
}
