import { sendEnquiryReceivedEmail } from "./enquiryEmails";
import { sendEnquiryReceivedWhatsApp } from "./enquiryWhatsApp";
import { sendAll } from "../../utils/sendAll";

// The enquiry reached the team: the visitor gets "we have received your enquiry" on both
// channels. Do not await it before answering: the visitor never waits for it.
export async function sendEnquiryReceivedMessages(input) {
  await sendAll([sendEnquiryReceivedEmail(input), sendEnquiryReceivedWhatsApp(input)]);
}
