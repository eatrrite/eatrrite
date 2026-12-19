"use server";

import { after } from "next/server";
import { BRAND } from "@/constants/brand";
import { sendAdminEnquiryEmail, sendEnquiryReceivedEmail } from "@/features/contact/messages/enquiryEmails";
import { sendAdminEnquiryWhatsApp, sendEnquiryReceivedWhatsApp } from "@/features/contact/messages/enquiryWhatsApp";
import { isPromotionalMessage } from "@/features/contact/utils/isPromotionalMessage";
import { validateEnquiry } from "@/features/contact/utils/validateEnquiry";
import type { ActionResult } from "@/utils/actionResult";

const NOT_DELIVERED = `We could not send your enquiry just now. Please WhatsApp or call us on ${BRAND.phone}.`;
const PROMOTIONAL = `This form is only for nutrition enquiries, and your message looks like a promotion. If we got that wrong, please WhatsApp or call us on ${BRAND.phone}.`;

// The contact form. The team gets the enquiry by email and WhatsApp first; only when at least
// one reached them does the visitor get "we have received your enquiry" (email and WhatsApp),
// after the page has its answer. Nothing is stored: the messages are the record.
export async function submitEnquiryAction(form: Record<string, unknown>): Promise<ActionResult> {
  // A hidden field people never see. Bots fill it in: tell them it worked and send nothing.
  if (typeof form.website === "string" && form.website.trim()) {
    console.warn("Enquiry ignored (hidden spam field filled)");
    return { ok: true };
  }
  const input = validateEnquiry(form);
  if (typeof input === "string") return { ok: false, error: input };
  // A sales pitch: nobody is messaged. The visitor is told, so a genuine person can still reach us.
  if (isPromotionalMessage(input.message)) {
    console.warn("Enquiry blocked (promotional message)");
    return { ok: false, error: PROMOTIONAL };
  }

  const [emailSent, whatsAppSent] = await Promise.all([sendAdminEnquiryEmail(input), sendAdminEnquiryWhatsApp(input)]);
  if (!emailSent && !whatsAppSent) {
    console.error("Enquiry not delivered: the team email and WhatsApp both failed or are not set up");
    return { ok: false, error: NOT_DELIVERED };
  }
  after(() => sendEnquiryReceivedEmail(input));
  after(() => sendEnquiryReceivedWhatsApp(input));
  return { ok: true };
}
