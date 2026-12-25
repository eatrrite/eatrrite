"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { confirmedPath } from "@/constants/routes/routes";
import { openCheckout } from "@/services/appointment/razorpayCheckout";
import { releaseHold, startBooking, verifyPayment } from "@/services/appointment/bookingService";
import { hideToast, showToast } from "@/utils/shared/showToast";

// Runs the booking: the server checks and holds the slot and creates the order → Razorpay
// checkout → the server verifies the payment and saves the booking → confirmation page.
// Every outcome shows a toast. `error` is only for the case where money was taken but the
// booking could not be completed: that message must stay on screen.
export function useBooking() {
  const router = useRouter();
  const locked = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const fail = (title, description, id) => {
    showToast("error", title, { id, description });
    return false;
  };

  // Opens the checkout for a held slot. Returns the payment, or null when nothing was paid; the
  // slot is then free for everyone again.
  async function checkout(order, input) {
    const prefill = { name: input.name, email: input.email, contact: input.phone };
    const result = await openCheckout(order, prefill).catch((cause) => {
      console.error("Checkout failed", cause);
      return { status: "failed", message: "The payment window could not open. Please try again." };
    });
    if (result.status === "paid") return result.payment;
    // Best effort: the hold runs out by itself anyway.
    releaseHold(order.holdId).catch((cause) => console.error(`The slot hold was not released: ${cause.message}`));
    if (result.status === "failed") fail("Payment failed", result.message);
    else showToast("info", "Payment cancelled", { description: "No money was taken. Pick your slot again to retry." });
    return null;
  }

  // Returns true when the booking is saved.
  async function pay(input) {
    const starting = showToast("pending", "Holding your slot…");
    let order;
    try {
      order = await startBooking(input);
    } catch (cause) {
      return fail("Could not start the booking", cause.message, starting);
    }
    hideToast(starting);

    const payment = await checkout(order, input);
    if (!payment) return false;

    const confirming = showToast("pending", "Confirming your payment…");
    let appointmentId;
    try {
      ({ appointmentId } = await verifyPayment(payment));
    } catch (cause) {
      // Money was taken, so do not invite another payment.
      const message = `${cause.message} Payment reference: ${payment.razorpay_payment_id}.`;
      setError(message);
      return fail("Booking not completed", message, confirming);
    }
    showToast("success", "Payment successful", { id: confirming, description: "Your slot is booked. One last step: the questionnaire." });
    router.push(confirmedPath(appointmentId));
    return true;
  }

  // One booking at a time. After a saved booking the page moves on, so the form stays locked.
  // The steps above turn every failure into a toast, so nothing here throws.
  async function book(input) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    const saved = await pay(input);
    locked.current = saved;
    if (!saved) setBusy(false);
  }

  return { book, busy, error };
}
