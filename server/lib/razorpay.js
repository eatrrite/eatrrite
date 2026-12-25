import { createHmac } from "node:crypto";

import { isSameSecret } from "../utils/isSameSecret";

const ORDERS_URL = "https://api.razorpay.com/v1/orders";
const TIMEOUT_MS = 10_000;

// Creates an order on Razorpay. The amount always comes from our database, never from the browser.
// Throws when Razorpay refuses or does not answer in time
export async function createOrder(feeRupees, receipt) {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const response = await fetch(ORDERS_URL, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    // The notes hold no personal details. Razorpay counts in paise
    body: JSON.stringify({ amount: feeRupees * 100, currency: "INR", receipt, notes: { purpose: "consultation" } }),
  });
  const order = await response.json();
  if (!response.ok || !order.id || !order.amount || !order.currency) {
    throw new Error(order.error?.description ?? `Razorpay order failed (HTTP ${response.status})`);
  }
  return order;
}

function isSignedWith(secret, content, signature) {
  // Anyone could sign with an empty secret
  if (!secret) throw new Error("A Razorpay secret is missing. Add it to server/.env.");
  return isSameSecret(signature, createHmac("sha256", secret).update(content).digest("hex"));
}

// The checkout signs "<order id>|<payment id>" with the key secret
export function isValidPaymentSignature(orderId, paymentId, signature) {
  return isSignedWith(process.env.RAZORPAY_KEY_SECRET, `${orderId}|${paymentId}`, signature);
}

// The webhook signs the raw request body with the webhook secret
export function isValidWebhookSignature(rawBody, signature) {
  return isSignedWith(process.env.RAZORPAY_WEBHOOK_SECRET, rawBody, signature);
}
