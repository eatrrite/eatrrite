import "server-only";
import { MESSAGES } from "@/constants/messages";
import { bookingMessageData } from "@/features/appointment/messages/bookingMessageData";
import type { BookingMessageData } from "@/features/appointment/types/bookingMessage";
import { sendWhatsAppMessage, sendWhatsAppToTeam } from "@/services/whatsapp";
import { firstName } from "@/utils/name";

// The booking WhatsApp messages (constants/messages.ts), twins of the emails in bookingEmails.ts.
// Each function loads the appointment and sends one Meta template. `bodyParams` fill the
// template's {{1}}, {{2}}… in order; a button's text is the end of its address. Wording:
// docs/messages.md. Returns true when Meta accepted it, false (with a log line) otherwise.

const MEET_PREFIX = "https://meet.google.com/";

// "https://meet.google.com/abc-defg-hij" → "abc-defg-hij", the end of the Meet button's address.
// Null for anything else, so a message never goes out with a broken button.
function meetCode(link: string): string | null {
  if (!link.startsWith(MEET_PREFIX)) return null;
  const code = link.slice(MEET_PREFIX.length).split(/[?#]/)[0];
  if (!/^[a-z0-9-]+$/i.test(code)) return null;
  return code;
}

const greetingName = (data: BookingMessageData) => firstName(data.name) || "there";

// Customer, after payment: booked, fill in the questionnaire.
// {{1}} first name, {{2}} date, {{3}} time. Button 0 ends in the appointment id.
export async function sendBookingConfirmedWhatsApp(appointmentId: string): Promise<boolean> {
  const data = await bookingMessageData(appointmentId);
  if (!data) return false;
  return sendWhatsAppMessage(data.phone, {
    template: MESSAGES.bookingConfirmed.whatsappTemplate,
    bodyParams: [greetingName(data), data.displayDate, data.displayTime],
    buttons: [{ index: 0, text: data.appointmentId }],
  });
}

// Customer, while the questionnaire is still empty. Same variables and button as above.
export async function sendReminderWhatsApp(appointmentId: string): Promise<boolean> {
  const data = await bookingMessageData(appointmentId);
  if (!data) return false;
  return sendWhatsAppMessage(data.phone, {
    template: MESSAGES.questionnaireReminder.whatsappTemplate,
    bodyParams: [greetingName(data), data.displayDate, data.displayTime],
    buttons: [{ index: 0, text: data.appointmentId }],
  });
}

// Customer, after the questionnaire: the Meet link as a button.
// {{1}} first name, {{2}} date, {{3}} time. Button 0 ends in the Meet code.
export async function sendMeetLinkWhatsApp(appointmentId: string): Promise<boolean> {
  const data = await bookingMessageData(appointmentId);
  if (!data) return false;
  const template = MESSAGES.meetLink.whatsappTemplate;
  const code = meetCode(data.meetLink);
  if (!code) {
    console.warn(`WhatsApp skipped (no Google Meet link): ${template}, appointment ${appointmentId}`);
    return false;
  }
  return sendWhatsAppMessage(data.phone, {
    template,
    bodyParams: [greetingName(data), data.displayDate, data.displayTime],
    buttons: [{ index: 0, text: code }],
  });
}

// Team, after the questionnaire, to every WHATSAPP_ADMIN_NUMBERS number.
// {{1}} name, {{2}} program, {{3}} date, {{4}} time, {{5}} mobile.
// Button 0 ends in the Meet code; button 1 (View appointment) ends in the appointment id.
export async function sendAdminBookingWhatsApp(appointmentId: string): Promise<boolean> {
  const data = await bookingMessageData(appointmentId);
  if (!data) return false;
  const template = MESSAGES.adminBooking.whatsappTemplate;
  const code = meetCode(data.meetLink);
  if (!code) {
    console.warn(`WhatsApp skipped (no Google Meet link): ${template}, appointment ${appointmentId}`);
    return false;
  }
  return sendWhatsAppToTeam({
    template,
    bodyParams: [data.name, data.service, data.displayDate, data.displayTime, data.phone],
    buttons: [
      { index: 0, text: code },
      { index: 1, text: data.appointmentId },
    ],
  });
}
