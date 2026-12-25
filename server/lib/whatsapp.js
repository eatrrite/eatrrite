import { WHATSAPP_GRAPH_VERSION, WHATSAPP_LANGUAGE } from "../constants/messages";
import { whatsAppNumber } from "../utils/phone";

// Kapso's WhatsApp API (docs.kapso.ai) takes the same template body as Meta's own
const KAPSO_URL = "https://api.kapso.ai/meta/whatsapp";
const TIMEOUT_MS = 10_000;

// Meta rejects variables that are empty or have new lines, tabs or runs of spaces
function cleanParam(text) {
  return text.replace(/\s+/g, " ").trim() || "-";
}

// The template's "components": the body variables, then one entry per URL button variable
function templateComponents({ bodyParams, buttons = [] }) {
  return [
    { type: "body", parameters: bodyParams.map((text) => ({ type: "text", text: cleanParam(text) })) },
    ...buttons.map(({ index, text }) => ({
      type: "button",
      sub_type: "url",
      index: String(index),
      parameters: [{ type: "text", text }],
    })),
  ];
}

async function postToKapso(to, message) {
  return fetch(`${KAPSO_URL}/${WHATSAPP_GRAPH_VERSION}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: { "X-API-Key": process.env.KAPSO_API_KEY, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: message.template,
        language: { code: WHATSAPP_LANGUAGE },
        components: templateComponents(message),
      },
    }),
  });
}

// Logs Meta's error code and text, never the phone number. Codes: docs/whatsapp.md
async function logSendError(template, response) {
  const body = await response.json().catch(() => null);
  const code = body?.error?.code ?? "none";
  const text = body?.error?.message ?? "no message";
  console.error(`WhatsApp failed: ${template} (HTTP ${response.status}, Meta code ${code}): ${text}`);
}

// Sends one template message. True when Meta accepted it (not that it was delivered), false with a
// log line otherwise. Never throws, so a booking never fails because of a message
export async function sendWhatsAppMessage(phone, message) {
  if (!process.env.KAPSO_API_KEY || !process.env.WHATSAPP_PHONE_NUMBER_ID) {
    console.warn(`WhatsApp skipped (not set up): ${message.template}`);
    return false;
  }
  const to = whatsAppNumber(phone);
  if (!to) {
    console.warn(`WhatsApp skipped (no usable number): ${message.template}`);
    return false;
  }

  try {
    const response = await postToKapso(to, message);
    if (!response.ok) await logSendError(message.template, response);
    return response.ok;
  } catch (error) {
    console.error(`WhatsApp failed (network or timeout): ${message.template} (${error.message})`);
    return false;
  }
}

// Sends one message to every number in WHATSAPP_ADMIN_NUMBERS, one at a time, so one bad number
// does not stop the others. True when at least one was accepted
export async function sendWhatsAppToTeam(message) {
  const numbers = (process.env.WHATSAPP_ADMIN_NUMBERS ?? "").split(",").map((number) => number.trim()).filter(Boolean);
  if (!numbers.length) {
    console.warn(`WhatsApp skipped (no WHATSAPP_ADMIN_NUMBERS): ${message.template}`);
    return false;
  }

  let anySent = false;
  for (const number of numbers) {
    const sent = await sendWhatsAppMessage(number, message);
    if (sent) anySent = true;
  }
  return anySent;
}
