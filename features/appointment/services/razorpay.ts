import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "@/config/env";
import { APPOINTMENT_SETTINGS } from "@/features/appointment/constants/appointment-settings";

// Everything the server does with Razorpay: create the order, and check the two signatures.
// The browser checkout is in razorpayCheckout.ts.

const ORDERS_URL = "https://api.razorpay.com/v1/orders";
const TIMEOUT_MS = 10_000;

type RazorpayOrder = { id: string; amount: number; currency: string };

type OrderResponse = { id?: string; amount?: number; currency?: string; error?: { description?: string } };

// Creates an order on Razorpay, as the official guide recommends. The amount always comes
// from the server, never from the browser. Throws when Razorpay refuses or does not answer in 10 seconds.
export async function createOrder(feeRupees: number, receipt: string, notes: Record<string, string>): Promise<RazorpayOrder> {
  const auth = Buffer.from(`${env.razorpayKeyId()}:${env.razorpayKeySecret()}`).toString("base64");
  const response = await fetch(ORDERS_URL, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify({ amount: feeRupees * 100, currency: APPOINTMENT_SETTINGS.currency, receipt, notes }),
  });
  const data: OrderResponse = await response.json();
  if (!response.ok || !data.id || !data.amount || !data.currency) {
    throw new Error(data.error?.description ?? `Razorpay order failed (HTTP ${response.status})`);
  }
  return { id: data.id, amount: data.amount, currency: data.currency };
}

// Compares the expected HMAC with the one sent, in constant time.
function hmacMatches(payload: string, secret: string, signature: string): boolean {
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const sent = Buffer.from(signature);
  if (expected.length !== sent.length) return false;
  return timingSafeEqual(expected, sent);
}

// Checkout success: signature = HMAC_SHA256(order_id + "|" + payment_id, key_secret).
export function isValidPaymentSignature(orderId: string, paymentId: string, signature: string, secret: string): boolean {
  return hmacMatches(`${orderId}|${paymentId}`, secret, signature);
}

// Webhook: signature = HMAC_SHA256(raw request body, webhook_secret).
export function isValidWebhookSignature(body: string, signature: string, secret: string): boolean {
  return hmacMatches(body, secret, signature);
}
