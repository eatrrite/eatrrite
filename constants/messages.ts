// Every email and WhatsApp message the site sends: when, to whom, and the WhatsApp template
// name exactly as created in Meta (a name or language that differs gives Meta error 132001).
// Wording, buttons and variables: docs/messages.md. The code for each message is in
// features/appointment/messages/ (booking) and features/contact/messages/ (contact form).
export const MESSAGES = {
  bookingConfirmed: {
    when: "Payment confirmed (new booking only)",
    to: "customer",
    email: "sendQuestionnaireEmail",
    whatsappTemplate: "booking_confirmed",
  },
  questionnaireReminder: {
    when: "Questionnaire still empty, at each reminder hour",
    to: "customer",
    email: "sendReminderEmail",
    whatsappTemplate: "questionnaire_reminder",
  },
  meetLink: {
    when: "Questionnaire submitted (first time only)",
    to: "customer",
    email: "sendMeetLinkEmail",
    whatsappTemplate: "consultation_meet_link",
  },
  adminBooking: {
    when: "Questionnaire submitted (first time only)",
    to: "team",
    email: "sendAdminBookingEmail",
    whatsappTemplate: "admin_booking_alert_v2",
  },
  adminEnquiry: {
    when: "Contact form sent",
    to: "team",
    email: "sendAdminEnquiryEmail",
    whatsappTemplate: "admin_new_enquiry",
  },
  enquiryReceived: {
    when: "Contact form reached the team",
    to: "customer",
    email: "sendEnquiryReceivedEmail (only if they gave an email)",
    whatsappTemplate: "enquiry_received",
  },
} as const;

/** Hours after payment when a reminder goes out while the questionnaire is empty (as on the PHP site). */
export const REMINDER_HOURS = [1, 3, 6, 12, 24, 30, 36];

/** The reminder hours that also go out on WhatsApp; the rest are email only. */
export const WHATSAPP_REMINDER_HOURS = [3, 24];

/** Every template is created in English, which Meta stores as "en". */
export const WHATSAPP_LANGUAGE = "en";

/** Kapso Meta-proxy Graph version (docs.kapso.ai send examples). Also used by `whatsapp:templates` on Meta. */
export const WHATSAPP_GRAPH_VERSION = "v24.0";
