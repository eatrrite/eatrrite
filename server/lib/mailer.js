import { LOGO_CID, LOGO_PNG_BASE64 } from "../messages/email/logo";
import { plainText } from "../messages/email/plainText";
import { SITE_URL } from "./clientOrigins";

const TIMEOUT_MS = 30_000;

// Sends one email. Render's free plan blocks email ports, so the website's one API route
// (client/src/app/api/send-email/route.js) passes it on to Gmail.
// `label` names it in the logs, because subjects hold client names. Returns false, with a log line,
// when mail is not set up or sending fails, so a booking never fails because of an email
export async function sendMail({ label, to, subject, html, replyTo }) {
  const { EMAIL_SECRET } = process.env;
  if (!EMAIL_SECRET || !to) {
    console.warn(`Email skipped (mail not set up): ${label}`);
    return false;
  }

  try {
    const response = await fetch(`${SITE_URL}/api/send-email`, {
      method: "POST",
      headers: { Authorization: `Bearer ${EMAIL_SECRET}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        to,
        replyTo,
        subject,
        html,
        text: plainText(html),
        logo: { cid: LOGO_CID, base64: LOGO_PNG_BASE64 },
      }),
    });
    if (response.ok) return true;

    const answer = await response.json().catch(() => null);
    console.error(`Email failed: ${label} (HTTP ${response.status}: ${answer?.error ?? "no message"})`);
    return false;
  } catch (error) {
    console.error(`Email failed (network or timeout): ${label} (${error.message})`);
    return false;
  }
}
