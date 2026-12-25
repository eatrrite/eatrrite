import { env } from "@/config/env";
import { confirmPaidBooking } from "@/features/appointment/services/confirmPaidBooking";
import { isValidWebhookSignature } from "@/features/appointment/services/razorpay";
import { fail, ok } from "@/utils/apiResponse";

type PaymentEvent = { event?: string; payload?: { payment?: { entity?: { id?: string; order_id?: string } } } };

// These events mean the money was received. Others, such as payment.failed, are ignored.
const PAID_EVENTS = ["payment.captured", "order.paid"];

// POST /api/payments/webhook ← Razorpay. Records a paid booking even when the customer closed the
// tab before the page confirmed it. On an error Razorpay sends the event again, which is safe.
export async function POST(request: Request) {
  const secret = env.razorpayWebhookSecret();
  if (!secret) return fail("Webhook is not set up.", 503);
  const body = await request.text();
  if (!isValidWebhookSignature(body, request.headers.get("x-razorpay-signature") ?? "", secret)) return fail("Invalid signature.");

  try {
    const { event = "unknown", payload } = JSON.parse(body) as PaymentEvent;
    const payment = payload?.payment?.entity;
    if (!PAID_EVENTS.includes(event) || !payment?.id || !payment.order_id) return ok({ ignored: event });
    const booking = await confirmPaidBooking(payment.order_id, payment.id);
    return ok({ status: booking.status });
  } catch (error) {
    console.error("Payment webhook failed", error);
    return fail("Could not process the event.", 500);
  }
}
