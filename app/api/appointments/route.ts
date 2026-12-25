import { randomUUID } from "node:crypto";
import { env } from "@/config/env";
import { getServices } from "@/features/appointment/services/bookingConfig";
import { attachOrder, createHold, releaseHold, slotSource } from "@/features/appointment/services/bookingDb";
import { createOrder } from "@/features/appointment/services/razorpay";
import type { BookingInput } from "@/features/appointment/types/booking";
import type { BookingSettings } from "@/features/appointment/types/slots";
import { SLOT_TAKEN, slotError } from "@/features/appointment/utils/slots";
import { validateBooking } from "@/features/appointment/utils/validateBooking";
import { fail, ok, readJson } from "@/utils/apiResponse";

// Creates the Razorpay order for a held slot. If that fails the slot is freed again.
async function startPayment(holdId: string, booking: BookingInput, settings: BookingSettings) {
  try {
    const order = await createOrder(settings.feeRupees, `er_${randomUUID().slice(0, 12)}`, { purpose: "consultation" });
    await attachOrder(holdId, order.id, booking);
    return order;
  } catch (error) {
    await releaseHold(holdId);
    throw error;
  }
}

// POST /api/appointments → checks the details and the slot, holds the slot, then creates the
// Razorpay order for the fee in er_settings. No personal details go into the order notes.
export async function POST(request: Request) {
  try {
    const checked = validateBooking(await readJson(request), await getServices());
    if (!checked.ok) return fail(checked.error);
    const booking = checked.data;

    const source = await slotSource();
    const problem = slotError(booking, source);
    if (problem) return fail(problem.message, problem.code === "taken" ? 409 : 400);

    const holdId = await createHold(booking.date, booking.time, source.settings);
    if (!holdId) return fail(SLOT_TAKEN, 409);

    const order = await startPayment(holdId, booking, source.settings);
    return ok({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: env.razorpayKeyId(),
      holdId,
      holdMinutes: source.settings.holdMinutes,
    });
  } catch (error) {
    console.error("Start booking failed", error);
    return fail("We could not start the payment. Please try again.", 500);
  }
}
