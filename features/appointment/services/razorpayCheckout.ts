import { BRAND } from "@/constants/brand";
import type {
  CheckoutOrder,
  CheckoutPrefill,
  CheckoutResult,
  RazorpayOptions,
} from "@/features/appointment/types/razorpay";

// Razorpay Standard Checkout in the browser. The server side is razorpay.ts.

const SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";
const LOAD_FAILED = "Payment window could not load. Check your connection and try again.";
const PAYMENT_FAILED = "Payment failed. Please try again.";

// Loads checkout.js once. Resolves false if it cannot load (offline, blocked).
function loadScript(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

// The checkout options. The checkout closes itself 2 minutes before the slot hold
// ends, so a payment can never land on an expired hold.
function checkoutOptions(order: CheckoutOrder, prefill: CheckoutPrefill, done: (result: CheckoutResult) => void): RazorpayOptions {
  return {
    key: order.keyId,
    amount: order.amount,
    currency: order.currency,
    order_id: order.orderId,
    name: BRAND.name,
    description: "Consultation booking",
    image: BRAND.logo,
    timeout: (order.holdMinutes - 2) * 60,
    prefill,
    theme: { color: BRAND.themeColor },
    handler: (payment) => done({ status: "paid", payment }),
    modal: { ondismiss: () => done({ status: "dismissed" }), confirm_close: true },
  };
}

// Opens the checkout and waits for the outcome. A failed attempt is not the end: Razorpay
// lets the customer retry inside the window. Only a success or closing the window ends it,
// so a late success is never lost. Closing after a failure reports that failure.
export async function openCheckout(order: CheckoutOrder, prefill: CheckoutPrefill): Promise<CheckoutResult> {
  const loaded = await loadScript();
  const Razorpay = window.Razorpay;
  if (!loaded || !Razorpay) return { status: "failed", message: LOAD_FAILED };

  return new Promise((resolve) => {
    let lastFailure = "";
    const finish = (result: CheckoutResult) => {
      if (result.status === "dismissed" && lastFailure) {
        resolve({ status: "failed", message: lastFailure });
        return;
      }
      resolve(result);
    };
    const checkout = new Razorpay(checkoutOptions(order, prefill, finish));
    checkout.on("payment.failed", (response) => {
      lastFailure = response.error.description ?? PAYMENT_FAILED;
    });
    checkout.open();
  });
}
