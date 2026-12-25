import "server-only";
import { sendMeetLinkEmail, sendQuestionnaireEmail } from "@/features/appointment/messages/bookingEmails";
import { bookingMessageData } from "@/features/appointment/messages/bookingMessageData";
import { sendAdminBookingWhatsApp, sendBookingConfirmedWhatsApp, sendMeetLinkWhatsApp } from "@/features/appointment/messages/bookingWhatsApp";
import { sendAdminBookingEmail } from "@/features/appointment/messages/teamBookingEmails";
import { sendAll } from "@/utils/sendAll";

// Every message a booking event sends, on both channels. Call one of these inside after(), so
// the customer never waits for them.

// The payment is confirmed: the customer gets the questionnaire link.
export async function sendBookingConfirmedMessages(appointmentId: string): Promise<void> {
  const data = await bookingMessageData(appointmentId);
  if (!data) return;
  await sendAll([sendQuestionnaireEmail(data), sendBookingConfirmedWhatsApp(data)]);
}

// The questionnaire is in: the customer gets the Meet link and the team gets the booking.
export async function sendQuestionnaireDoneMessages(appointmentId: string): Promise<void> {
  const data = await bookingMessageData(appointmentId);
  if (!data) return;
  await sendAll([sendMeetLinkEmail(data), sendMeetLinkWhatsApp(data), sendAdminBookingEmail(data), sendAdminBookingWhatsApp(data)]);
}
