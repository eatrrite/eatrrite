"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { confirmedPath } from "@/constants/routes";
import { openCheckout } from "@/features/appointment/services/razorpayCheckout";
import { releaseHold, startBooking, verifyPayment } from "@/features/appointment/services/bookingApi";
import type { BookingInput } from "@/features/appointment/types/booking";
import type { CheckoutOrder, RazorpaySuccess } from "@/features/appointment/types/razorpay";
import { toast } from "sonner";
import { useShowToast } from "@/hooks/useShowToast";

// Runs the booking: the server checks and holds the slot and creates the order → Razorpay
// checkout → the server verifies the payment and saves the booking → confirmation page.
// Every outcome shows a toast. `error` is only for the case where money was taken but the
// booking could not be completed: that message must stay on screen.
export function useBooking() {
  const router = useRouter();
  const showToast = useShowToast();
  const locked = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const fail = (title: string, description: string, id?: string | number) => {
    showToast({ title, description, type: "error", id });
    return false;
  };

  // Opens the checkout for a held slot. Returns the payment, or null when nothing was paid; the
  // slot is then free for everyone again.
  async function checkout(order: CheckoutOrder, input: BookingInput): Promise<RazorpaySuccess | null> {
    const prefill = { name: input.name, email: input.email, contact: input.phone };
    const result = await openCheckout(order, prefill).catch((cause: unknown) => {
      console.error("Checkout failed", cause);
      return { status: "failed" as const, message: "The payment window could not open. Please try again." };
    });
    if (result.status === "paid") return result.payment;
    void releaseHold(order.holdId);
    if (result.status === "failed") fail("Payment failed", result.message);
    else showToast({ title: "Payment cancelled", description: "No money was taken. Pick your slot again to retry.", type: "info" });
    return null;
  }

  // Returns true when the booking is saved.
  async function pay(input: BookingInput): Promise<boolean> {
    const starting = showToast({ title: "Holding your slot…", type: "pending" });
    const order = await startBooking(input);
    if (!order.ok) return fail("Could not start the booking", order.error, starting);
    toast.dismiss(starting);

    const payment = await checkout(order, input);
    if (!payment) return false;

    const confirming = showToast({ title: "Confirming your payment…", type: "pending" });
    const saved = await verifyPayment(payment);
    if (!saved.ok) {
      // Money was taken, so do not invite another payment.
      const message = `${saved.error} Payment reference: ${payment.razorpay_payment_id}.`;
      setError(message);
      return fail("Booking not completed", message, confirming);
    }
    showToast({ title: "Payment successful", description: "Your slot is booked. One last step: the questionnaire.", type: "success", id: confirming });
    router.push(confirmedPath(saved.appointmentId));
    return true;
  }

  // One booking at a time. After a saved booking the page moves on, so the form stays locked.
  // The steps above turn every failure into a toast, so nothing here throws.
  async function book(input: BookingInput) {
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
