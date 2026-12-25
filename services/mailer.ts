import "server-only";
import nodemailer from "nodemailer";
import { env } from "@/config/env";
import { LOGO_CID, LOGO_PNG_BASE64 } from "@/emails/logo";
import { plainText } from "@/emails/plainText";

// `label` names the email in the logs, because subjects hold client names.
type Mail = { label: string; to: string; subject: string; html: string; replyTo?: string };

// Sends one email over SMTP.
// Returns false, with a log line, when mail is not set up or sending fails, so a booking
// never fails because of an email.
export async function sendMail({ label, to, subject, html, replyTo }: Mail): Promise<boolean> {
  const host = env.smtpHost();
  const user = env.smtpUser();
  if (!host || !user || !env.smtpPass() || !to) {
    console.warn(`Email skipped (mail not set up): ${label}`);
    return false;
  }
  const port = env.smtpPort();
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass: env.smtpPass() },
  });
  try {
    await transport.sendMail({
      from: { name: env.mailFromName(), address: env.mailFrom() || user },
      to,
      replyTo,
      subject,
      html,
      text: plainText(html),
      // The logo travels inside the email (cid:eatrrite-logo), so it shows in every mail app.
      attachments: [{ filename: "eatrrite-logo.png", content: Buffer.from(LOGO_PNG_BASE64, "base64"), cid: LOGO_CID, contentType: "image/png" }],
    });
    return true;
  } catch (error) {
    // Only the code: the full SMTP error can hold the recipient's address.
    console.error(`Email failed: ${label} (${errorCode(error)})`);
    return false;
  }
}

// The short reason from nodemailer, such as "EAUTH" (wrong password) or "ETIMEDOUT".
function errorCode(error: unknown): string {
  if (error instanceof Error && "code" in error) return String(error.code);
  return "unknown error";
}
