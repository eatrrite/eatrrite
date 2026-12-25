import { createHash, timingSafeEqual } from "node:crypto";
import nodemailer from "nodemailer";

// The only API route in the client. Render's free plan blocks email ports, so the server writes each
// email and sends it here, and this route hands it to Gmail. Without the secret anyone could send
// emails in our name.

const TIMEOUT_MS = 15_000;

function isAllowed(request) {
  const hash = (text) => createHash("sha256").update(text).digest();
  const sent = request.headers.get("authorization") ?? "";
  return timingSafeEqual(hash(sent), hash(`Bearer ${process.env.EMAIL_SECRET}`));
}

function isText(value) {
  return typeof value === "string" && value.trim() !== "";
}

function createTransport() {
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: TIMEOUT_MS,
    greetingTimeout: TIMEOUT_MS,
    socketTimeout: TIMEOUT_MS,
  });
}

export async function POST(request) {
  const { EMAIL_SECRET, SMTP_HOST, SMTP_USER, SMTP_PASS, MAIL_FROM, MAIL_FROM_NAME } = process.env;
  if (!EMAIL_SECRET || !SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return Response.json({ error: "Email is not set up" }, { status: 503 });
  }
  if (!isAllowed(request)) return Response.json({ error: "Not allowed" }, { status: 403 });

  const email = await request.json().catch(() => null);
  const isComplete = [email?.to, email?.subject, email?.html, email?.text, email?.logo?.cid, email?.logo?.base64].every(isText);
  if (!isComplete) return Response.json({ error: "Incomplete email" }, { status: 400 });

  try {
    await createTransport().sendMail({
      from: { name: MAIL_FROM_NAME || "Eat Rrite", address: MAIL_FROM || SMTP_USER },
      to: email.to,
      replyTo: isText(email.replyTo) ? email.replyTo : undefined,
      subject: email.subject,
      html: email.html,
      text: email.text,
      // The logo travels inside the email, so it shows in every mail app
      attachments: [
        {
          filename: "eatrrite-logo.png",
          content: Buffer.from(email.logo.base64, "base64"),
          cid: email.logo.cid,
          contentType: "image/png",
        },
      ],
    });
    return Response.json({ sent: true });
  } catch (error) {
    // Only the code, such as EAUTH (wrong password): the full error can hold the recipient's address
    const code = error.code ?? "unknown error";
    console.error(`Email failed (${code})`);
    return Response.json({ error: `Gmail refused it (${code})` }, { status: 502 });
  }
}
