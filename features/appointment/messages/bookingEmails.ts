import "server-only";
import { BRAND } from "@/constants/brand";
import { emailLayout } from "@/emails/layout";
import { button, detailsCard, note, sectionTitle } from "@/emails/parts";
import { escapeHtml } from "@/emails/theme";
import { bookingRows, bookingWhen } from "@/features/appointment/messages/bookingEmailParts";
import type { BookingMessageData } from "@/features/appointment/types/bookingMessage";
import { sendMail } from "@/services/mailer";
import { firstName } from "@/utils/name";

// The booking emails to the customer. Each function writes one email and sends it, and has a
// WhatsApp twin in bookingWhatsApp.ts. Returns true when the mail server accepted it, false
// (with a log line) otherwise.

const greeting = (data: BookingMessageData) => `Hi ${escapeHtml(firstName(data.name) || "there")}`;
const RESCHEDULE = `Need a different time? Reply to this email or WhatsApp us on ${BRAND.phone}.`;

// Customer, right after payment. The one job: fill in the questionnaire, which unlocks the Meet link.
export async function sendQuestionnaireEmail(data: BookingMessageData): Promise<boolean> {
  if (!data.email) return false;
  const html = emailLayout({
    preheader: "Fill in a 5-minute questionnaire to receive your Google Meet link.",
    eyebrow: "Payment received",
    heading: "Your consultation is booked",
    intro: `${greeting(data)}, thank you for booking with ${BRAND.name}. Your slot is reserved. <strong>One step is left:</strong> fill in a short questionnaire so ${BRAND.founder} can prepare for your call. Your Google Meet link is sent by email and WhatsApp as soon as you submit it.`,
    body:
      button(data.questionnaireUrl, "Fill in the questionnaire") +
      sectionTitle("Your booking") +
      detailsCard(bookingRows(data)) +
      note(`The questionnaire takes about 5 minutes. ${RESCHEDULE}`),
  });
  return sendMail({ label: "questionnaire link", to: data.email, subject: `Booking confirmed for ${bookingWhen(data)}: one step left`, html });
}

// Customer, from the reminder job while the questionnaire is still empty.
export async function sendReminderEmail(data: BookingMessageData): Promise<boolean> {
  if (!data.email) return false;
  const html = emailLayout({
    preheader: "Your slot is reserved. Submit the questionnaire to get your Google Meet link.",
    eyebrow: "Friendly reminder",
    heading: "Your questionnaire is still pending",
    intro: `${greeting(data)}, your consultation is reserved, but we have not received your questionnaire yet. Once you submit it, your Google Meet link is sent by email and WhatsApp straight away.`,
    body:
      button(data.questionnaireUrl, "Fill in the questionnaire") +
      sectionTitle("Your booking") +
      detailsCard(bookingRows(data)) +
      note("These reminders stop as soon as you submit the questionnaire."),
  });
  return sendMail({ label: "questionnaire reminder", to: data.email, subject: `Reminder: your questionnaire for ${bookingWhen(data)}`, html });
}

// Customer, after the questionnaire: the Meet link first, then the booking.
export async function sendMeetLinkEmail(data: BookingMessageData): Promise<boolean> {
  if (!data.email) return false;
  if (!data.meetLink) {
    console.warn(`Email skipped (no Meet link): appointment ${data.appointmentId}`);
    return false;
  }
  const html = emailLayout({
    preheader: `Join on ${data.longDate} at ${data.time} IST. Keep this email handy.`,
    eyebrow: "Questionnaire received",
    heading: "Your Google Meet link is ready",
    intro: `${greeting(data)}, thank you for completing the questionnaire. ${BRAND.founder} will go through your answers before you meet. Use the button below to join at your booked time.`,
    body:
      button(data.meetLink, "Join Google Meet") +
      sectionTitle("Your consultation") +
      detailsCard(bookingRows(data)) +
      note(`Join a couple of minutes early from a quiet place, with any recent reports nearby. ${RESCHEDULE}`),
  });
  return sendMail({ label: "Meet link", to: data.email, subject: `Your Google Meet link for ${bookingWhen(data)}`, html });
}
