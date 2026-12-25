import { BRAND } from "../../constants/brand";
import { BOOK_PATH } from "../../constants/pagePaths";
import { SITE_URL } from "../../lib/clientOrigins";
import { emailLayout } from "../email/layout";
import { button, detailsCard, note, secondaryButton, sectionTitle } from "../email/parts";
import { escapeHtml } from "../email/theme";
import { sendMail } from "../../lib/mailer";
import { firstName } from "../../utils/firstName";

// The contact-form emails. Each function writes one email and sends it.
// Each has a WhatsApp twin in enquiryWhatsApp.js. Returns true when the mail server accepted
// it, false (with a log line) otherwise.

// The rows the visitor filled in, leaving out the empty optional ones.
function enquiryRows(data) {
  const city = data.city ? [["City", data.city]] : [];
  const message = data.message ? [["Message", data.message]] : [];
  return [["Program", data.program], ...city, ...message];
}

// Customer: "we have received your enquiry". Only when they gave an email.
export async function sendEnquiryReceivedEmail(data) {
  if (!data.email) return false;
  const html = emailLayout({
    preheader: "Thank you for contacting Eat Rrite. We will get back to you soon.",
    eyebrow: "Enquiry received",
    heading: "Thank you for reaching out",
    intro: `Hi ${escapeHtml(firstName(data.name) || "there")}, thank you for contacting ${BRAND.name}. We have received your enquiry, and our team will get back to you soon on WhatsApp or by phone at +91 ${escapeHtml(data.phone)}.`,
    footerNote: "Anything to add? Reply to this email or message us.",
    body:
      sectionTitle("Your enquiry") +
      detailsCard(enquiryRows(data)) +
      note("Ready to begin? You can book a 30-minute online consultation at a time that suits you.") +
      button(`${SITE_URL}${BOOK_PATH}`, "Book a consultation"),
  });
  const subject = `We have received your enquiry, ${firstName(data.name) || "thank you"}`;
  return sendMail({ label: "enquiry received", to: data.email, subject, html });
}

// Team: the full enquiry, message included, to every ADMIN_NOTIFY_EMAIL address. Replying to it
// answers the visitor.
export async function sendAdminEnquiryEmail(data) {
  const html = emailLayout({
    preheader: `${data.name} · +91 ${data.phone} · ${data.program}`,
    eyebrow: "New website enquiry",
    heading: `New enquiry from ${data.name}`,
    intro: "Someone sent the contact form on the website. Reply on WhatsApp or call them back.",
    signOff: false,
    footerNote: "Sent to the team from the website contact form.",
    body:
      button(`https://wa.me/91${data.phone}`, "Reply on WhatsApp") +
      secondaryButton(`tel:+91${data.phone}`, `Call +91 ${data.phone}`) +
      sectionTitle("Enquiry") +
      detailsCard([["Name", data.name], ["Mobile", `+91 ${data.phone}`], ["Email", data.email || "Not given"], ...enquiryRows(data)]),
  });
  const subject = `New enquiry: ${data.name}, ${data.program}`;
  return sendMail({ label: "team enquiry", to: process.env.ADMIN_NOTIFY_EMAIL, replyTo: data.email || undefined, subject, html });
}
