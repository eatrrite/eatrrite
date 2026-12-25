import { env } from "@/config/env";
import { confirmPaidBooking } from "@/features/appointment/services/confirmPaidBooking";
import { isValidPaymentSignature } from "@/features/appointment/services/razorpay";
import { fail, ok, readJson } from "@/utils/apiResponse";
import { cleanText } from "@/utils/validate";

// POST /api/payments/verify → checks the Razorpay signature, then saves the booking that the order
// was created for. Calling it twice for one payment returns the same appointment.
export async function POST(request: Request) {
  const body = await readJson(request);
  const orderId = cleanText(body.razorpay_order_id);
  const paymentId = cleanText(body.razorpay_payment_id);
  const signature = cleanText(body.razorpay_signature);
  if (!orderId || !paymentId || !signature) return fail("Payment details are incomplete.");
  try {
    if (!isValidPaymentSignature(orderId, paymentId, signature, env.razorpayKeySecret())) return fail("Payment could not be verified.");
    const booking = await confirmPaidBooking(orderId, paymentId);
    if (booking.status === "confirmed") return ok({ appointmentId: booking.appointmentId });
    if (booking.status === "taken") return fail("Your payment went through, but this slot was taken. Please contact us to rebook.", 409);
  } catch (error) {
    console.error(`Could not save the booking for payment ${paymentId}`, error);
  }
  return fail("Your payment was received, but we could not save the booking. Please contact us.", 500);
}
