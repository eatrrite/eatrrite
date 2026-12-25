import "server-only";
import { env } from "@/config/env";
import { BRAND } from "@/constants/brand";
import { emailLayout } from "@/emails/layout";
import { button, detailsCard, note, secondaryButton, sectionTitle, type DetailRow } from "@/emails/parts";
import { escapeHtml } from "@/emails/theme";
import { bookingMessageData } from "@/features/appointment/messages/bookingMessageData";
import type { BookingInput } from "@/features/appointment/types/booking";
import type { BookingMessageData } from "@/features/appointment/types/bookingMessage";
import { displayDate, displayTime } from "@/features/appointment/utils/time";
import { sendMail } from "@/services/mailer";
import { firstName } from "@/utils/name";

// The booking emails (constants/messages.ts). Each function loads the appointment, writes one
// email and sends it. Each has a WhatsApp twin in bookingWhatsApp.ts. Returns true when the mail
// server accepted it, false (with a log line) otherwise.

const slotRows = (data: BookingMessageData): DetailRow[] => [
  ["Program", data.service],
  ["Date", data.displayDate],
  ["Time", `${data.displayTime} IST`],
  ["Duration", `${data.meetingMinutes} minutes`],
  ["Where", "Online, on Google Meet"],
];
const when = (data: BookingMessageData) => `${data.shortDate}, ${data.displayTime} IST`;
const greeting = (data: BookingMessageData) => `Hi ${escapeHtml(firstName(data.name) || "there")}`;
const RESCHEDULE = `Need a different time? Reply to this email or WhatsApp us on ${BRAND.phone}.`;

// Customer, right after payment. The one job: fill in the questionnaire, which unlocks the Meet link.
export async function sendQuestionnaireEmail(appointmentId: string): Promise<boolean> {
  const data = await bookingMessageData(appointmentId);
  if (!data?.email) return false;
  const html = emailLayout({
    preheader: "Fill in a 5-minute questionnaire to receive your Google Meet link.",
    eyebrow: "Payment received",
    heading: "Your consultation is booked",
    intro: `${greeting(data)}, thank you for booking with ${BRAND.name}. Your slot is reserved. <strong>One step is left:</strong> fill in a short questionnaire so ${BRAND.founder} can prepare for your call. Your Google Meet link is sent by email and WhatsApp as soon as you submit it.`,
    body:
      button(data.questionnaireUrl, "Fill in the questionnaire") +
      sectionTitle("Your booking") +
      detailsCard(slotRows(data)) +
      note(`The questionnaire takes about 5 minutes. ${RESCHEDULE}`),
  });
  return sendMail({ to: data.email, subject: `Booking confirmed for ${when(data)}: one step left`, html });
}

// Customer, from the reminder job while the questionnaire is still empty.
export async function sendReminderEmail(appointmentId: string): Promise<boolean> {
  const data = await bookingMessageData(appointmentId);
  if (!data?.email) return false;
  const html = emailLayout({
    preheader: "Your slot is reserved. Submit the questionnaire to get your Google Meet link.",
    eyebrow: "Friendly reminder",
    heading: "Your questionnaire is still pending",
    intro: `${greeting(data)}, your consultation is reserved, but we have not received your questionnaire yet. Once you submit it, your Google Meet link is sent by email and WhatsApp straight away.`,
    body:
      button(data.questionnaireUrl, "Fill in the questionnaire") +
      sectionTitle("Your booking") +
      detailsCard(slotRows(data)) +
      note("These reminders stop as soon as you submit the questionnaire."),
  });
  return sendMail({ to: data.email, subject: `Reminder: your questionnaire for ${when(data)}`, html });
}

// Customer, after the questionnaire: the Meet link first, then the booking.
export async function sendMeetLinkEmail(appointmentId: string): Promise<boolean> {
  const data = await bookingMessageData(appointmentId);
  if (!data?.email) return false;
  if (!data.meetLink) {
    console.warn(`Email skipped (no Meet link): appointment ${appointmentId}`);
    return false;
  }
  const html = emailLayout({
    preheader: `Join on ${data.displayDate} at ${data.displayTime} IST. Keep this email handy.`,
    eyebrow: "Questionnaire received",
    heading: "Your Google Meet link is ready",
    intro: `${greeting(data)}, thank you for completing the questionnaire. ${BRAND.founder} will go through your answers before you meet. Use the button below to join at your booked time.`,
    body:
      button(data.meetLink, "Join Google Meet") +
      sectionTitle("Your consultation") +
      detailsCard(slotRows(data)) +
      note(`Join a couple of minutes early from a quiet place, with any recent reports nearby. ${RESCHEDULE}`),
  });
  return sendMail({ to: data.email, subject: `Your Google Meet link for ${when(data)}`, html });
}

// Team, after the questionnaire, to every ADMIN_NOTIFY_EMAIL address. Replying answers the
// customer. No health answers here: they stay in the admin.
export async function sendAdminBookingEmail(appointmentId: string): Promise<boolean> {
  const data = await bookingMessageData(appointmentId);
  if (!data) return false;
  if (!data.meetLink) {
    console.warn(`Email skipped (no Meet link): team booking, appointment ${appointmentId}`);
    return false;
  }
  const paymentRow: DetailRow[] = data.paymentId ? [["Payment ID", data.paymentId]] : [];
  const html = emailLayout({
    preheader: `${data.name} · ${data.displayDate} at ${data.displayTime} IST`,
    eyebrow: "New paid consultation",
    heading: `${data.name} is ready to meet`,
    intro: "A client has paid and completed the questionnaire. Their answers are in the admin.",
    signOff: false,
    footerNote: "Sent to the team from the website booking flow.",
    body:
      button(data.meetLink, "Join Google Meet") +
      secondaryButton(data.adminAppointmentUrl, "View appointment") +
      sectionTitle("Booking") +
      detailsCard([["Name", data.name], ["Email", data.email || "Not given"], ["Mobile", data.phone], ...slotRows(data), ...paymentRow]),
  });
  const subject = `New consultation: ${data.name}, ${when(data)}`;
  return sendMail({ to: env.adminNotifyEmail(), replyTo: data.email || undefined, subject, html });
}

// Team, when a payment arrived but its slot was already taken: the customer needs a new time or
// a refund. No WhatsApp twin, because it should almost never happen.
export async function sendPaidNotBookedEmail(booking: BookingInput, paymentId: string): Promise<boolean> {
  const slot = `${displayDate(booking.date)}, ${displayTime(booking.time)} IST`;
  const html = emailLayout({
    preheader: `${booking.name} paid, but ${slot} was already taken.`,
    eyebrow: "Action needed",
    heading: "Paid, but not booked",
    intro: "This client paid, but someone else already has the slot. Please offer a new time, or refund the payment in Razorpay.",
    signOff: false,
    footerNote: "Sent to the team from the website booking flow.",
    body:
      sectionTitle("Client") +
      detailsCard([
        ["Name", booking.name], ["Mobile", `+91 ${booking.phone}`], ["Email", booking.email],
        ["Program", booking.service], ["Slot they chose", slot], ["Payment ID", paymentId],
      ]),
  });
  return sendMail({ to: env.adminNotifyEmail(), replyTo: booking.email, subject: `Action needed: ${booking.name} paid, but the slot was taken`, html });
}
