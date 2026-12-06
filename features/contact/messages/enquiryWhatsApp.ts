import "server-only";
import { MESSAGES } from "@/constants/messages";
import type { EnquiryInput } from "@/features/contact/types/enquiry";
import { sendWhatsAppMessage, sendWhatsAppToTeam } from "@/services/whatsapp";
import { firstName } from "@/utils/name";

// The contact-form WhatsApp messages (constants/messages.ts), twins of enquiryEmails.ts.
// `bodyParams` fill the template's {{1}}, {{2}}… in order (wording: docs/messages.md).
// The free-text message never goes on WhatsApp: it may hold health details, so it stays in
// the team email. Returns true when Meta accepted it, false (with a log line) otherwise.

// Customer: "we have received your enquiry", to the number they typed.
// {{1}} first name, {{2}} program. No buttons.
export async function sendEnquiryReceivedWhatsApp(data: EnquiryInput): Promise<boolean> {
  return sendWhatsAppMessage(data.phone, {
    template: MESSAGES.enquiryReceived.whatsappTemplate,
    bodyParams: [firstName(data.name) || "there", data.program],
  });
}

// Team: the enquiry. {{1}} name, {{2}} mobile, {{3}} city, {{4}} program. No buttons: Meta does
// not allow wa.me links in buttons, and WhatsApp makes the "+91 …" mobile tappable (chat or call).
export async function sendAdminEnquiryWhatsApp(data: EnquiryInput): Promise<boolean> {
  return sendWhatsAppToTeam({
    template: MESSAGES.adminEnquiry.whatsappTemplate,
    bodyParams: [data.name, `+91 ${data.phone}`, data.city || "Not given", data.program],
  });
}
