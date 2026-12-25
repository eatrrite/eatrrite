// Each WhatsApp template's name, exactly as created in Meta (a different name or language gives
// Meta error 132001). When each message goes out and its wording: docs/whatsapp.md.
export const WHATSAPP_TEMPLATES = {
  bookingConfirmed: "booking_confirmed",
  questionnaireReminder: "questionnaire_reminder",
  meetLink: "consultation_meet_link",
  adminBooking: "admin_booking_alert_v2",
  adminEnquiry: "admin_new_enquiry",
  enquiryReceived: "enquiry_received",
};

/** Hours after payment when a reminder goes out while the questionnaire is empty. */
export const REMINDER_HOURS = [1, 3, 6, 12, 24, 30, 36];

/** The reminder hours that also go out on WhatsApp; the rest are email only. */
export const WHATSAPP_REMINDER_HOURS = [3, 24];

/** Every template is created in English, which Meta stores as "en". */
export const WHATSAPP_LANGUAGE = "en";

/** Kapso Meta-proxy Graph version (docs.kapso.ai send examples). Also used by `whatsapp:templates` on Meta. */
export const WHATSAPP_GRAPH_VERSION = "v24.0";
