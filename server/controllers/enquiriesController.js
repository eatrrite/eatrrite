import { BRAND } from "../constants/brand";
import { sendAdminEnquiryEmail } from "../messages/enquiry/enquiryEmails";
import { sendEnquiryReceivedMessages } from "../messages/enquiry/enquiryEvents";
import { sendAdminEnquiryWhatsApp } from "../messages/enquiry/enquiryWhatsApp";
import { isPromotionalMessage } from "../utils/isPromotionalMessage";
import { cleanText } from "../utils/validate";
import { validateEnquiry } from "../utils/validateEnquiry";

const NOT_DELIVERED = `We could not send your enquiry just now. Please WhatsApp or call us on ${BRAND.phone}.`;
const PROMOTIONAL = `This form is only for nutrition enquiries, and your message looks like a promotion. If we got that wrong, please WhatsApp or call us on ${BRAND.phone}.`;

// The contact form. The team gets the enquiry first; only when at least one message reached them does the
// visitor get "we have received your enquiry". Nothing is stored: the messages are the record
export async function createEnquiry(req, res) {
  // A hidden field people never see. Bots fill it in: tell them it worked and send nothing
  if (cleanText(req.body.website)) {
    console.warn("Enquiry ignored (hidden spam field filled)");
    return res.json({ success: true });
  }

  const { ok, error, data: enquiry } = validateEnquiry(req.body);
  if (!ok) return res.status(400).json({ error });

  // A sales pitch: nobody is messaged. The visitor is told, so a genuine person can still reach us
  if (isPromotionalMessage(enquiry.message)) {
    console.warn("Enquiry blocked (promotional message)");
    return res.status(400).json({ error: PROMOTIONAL });
  }

  const [emailSent, whatsAppSent] = await Promise.all([sendAdminEnquiryEmail(enquiry), sendAdminEnquiryWhatsApp(enquiry)]);
  if (!emailSent && !whatsAppSent) {
    console.error("Enquiry not delivered: the team email and WhatsApp both failed or are not set up");
    return res.status(500).json({ error: NOT_DELIVERED });
  }
  res.json({ success: true });
  sendEnquiryReceivedMessages(enquiry).catch((error) => console.error("Enquiry messages failed:", error.message));
}
