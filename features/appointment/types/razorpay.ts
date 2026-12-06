// The parts of Razorpay Standard Checkout (checkout.js) this site uses.
export type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export type RazorpayFailure = { error: { description?: string; reason?: string } };

export type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  image?: string;
  timeout?: number;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: RazorpaySuccess) => void;
  modal: { ondismiss: () => void; confirm_close?: boolean };
};

/** The order from POST /api/appointments, with the held slot and how long it is held. */
export type CheckoutOrder = { orderId: string; amount: number; currency: string; keyId: string; holdId: string; holdMinutes: number };

export type CheckoutPrefill = { name: string; email: string; contact: string };

/** How the checkout ended: paid, closed by the customer, or failed (with the reason). */
export type CheckoutResult =
  | { status: "paid"; payment: RazorpaySuccess }
  | { status: "dismissed" }
  | { status: "failed"; message: string };

export type RazorpayInstance = {
  open: () => void;
  on: (event: "payment.failed", callback: (response: RazorpayFailure) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}
