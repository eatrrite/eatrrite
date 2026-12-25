import "server-only";
import { env } from "@/config/env";
import { emailLayout } from "@/emails/layout";
import { button, detailsCard, secondaryButton, sectionTitle, type DetailRow } from "@/emails/parts";
import { bookingRows, bookingWhen } from "@/features/appointment/messages/bookingEmailParts";
import type { BookingInput } from "@/features/appointment/types/booking";
import type { BookingMessageData } from "@/features/appointment/types/bookingMessage";
import { sendMail } from "@/services/mailer";
import { formatDate, formatTime } from "@/utils/dateTime";

// The booking emails to the team. Returns true when the mail server accepted it, false (with a
// log line) otherwise.

// Team, after the questionnaire, to every ADMIN_NOTIFY_EMAIL address. Replying answers the
// customer. No health answers here: they stay in the admin.
export async function sendAdminBookingEmail(data: BookingMessageData): Promise<boolean> {
  if (!data.meetLink) {
    console.warn(`Email skipped (no Meet link): team booking, appointment ${data.appointmentId}`);
    return false;
  }
  const paymentRow: DetailRow[] = data.paymentId ? [["Payment ID", data.paymentId]] : [];
  const html = emailLayout({
    preheader: `${data.name} · ${data.longDate} at ${data.time} IST`,
    eyebrow: "New paid consultation",
    heading: `${data.name} is ready to meet`,
    intro: "A client has paid and completed the questionnaire. Their answers are in the admin.",
    signOff: false,
    footerNote: "Sent to the team from the website booking flow.",
    body:
      button(data.meetLink, "Join Google Meet") +
      secondaryButton(data.adminAppointmentUrl, "View appointment") +
      sectionTitle("Booking") +
      detailsCard([["Name", data.name], ["Email", data.email || "Not given"], ["Mobile", data.phone], ...bookingRows(data), ...paymentRow]),
  });
  const subject = `New consultation: ${data.name}, ${bookingWhen(data)}`;
  return sendMail({ label: "team booking", to: env.adminNotifyEmail(), replyTo: data.email || undefined, subject, html });
}

// Team, when a payment arrived but its slot was already taken: the customer needs a new time or
// a refund. No WhatsApp twin, because it should almost never happen.
export async function sendPaidNotBookedEmail(booking: BookingInput, paymentId: string): Promise<boolean> {
  const slot = `${formatDate(booking.date)}, ${formatTime(booking.time)} IST`;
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
  return sendMail({ label: "paid, but not booked", to: env.adminNotifyEmail(), replyTo: booking.email, subject: `Action needed: ${booking.name} paid, but the slot was taken`, html });
}
