import "server-only";
import { sendEnquiryReceivedEmail } from "@/features/contact/messages/enquiryEmails";
import { sendEnquiryReceivedWhatsApp } from "@/features/contact/messages/enquiryWhatsApp";
import type { EnquiryInput } from "@/features/contact/types/enquiry";
import { sendAll } from "@/utils/sendAll";

// The enquiry reached the team: the visitor gets "we have received your enquiry" on both
// channels. Call it inside after(), so the visitor never waits for it.
export async function sendEnquiryReceivedMessages(input: EnquiryInput): Promise<void> {
  await sendAll([sendEnquiryReceivedEmail(input), sendEnquiryReceivedWhatsApp(input)]);
}
