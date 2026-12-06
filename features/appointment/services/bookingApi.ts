import { API_URL } from "@/constants/api";
import type { CheckoutOrder } from "@/features/appointment/hooks/useRazorpayCheckout";
import type { BookingInput } from "@/features/appointment/types/booking";
import type { RazorpaySuccess } from "@/features/appointment/types/razorpay";

type ApiResult<T> = ({ ok: true } & T) | { ok: false; error: string };
type ApiRoute = { url: string; method: string };

const NETWORK_ERROR = "Network error. Please check your connection and try again.";

// One JSON request helper for the browser. Network errors become a readable message.
async function send<T>(route: ApiRoute, body: unknown): Promise<ApiResult<T>> {
  try {
    const response = await fetch(route.url, {
      method: route.method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return await response.json();
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  }
}

// Checks the slot, holds it and creates the Razorpay order.
export const startBooking = (input: BookingInput) => send<CheckoutOrder>(API_URL.startBooking, input);

// Frees a held slot after the payment was closed or failed. Best effort: the hold runs out anyway.
export const releaseHold = (holdId: string) => send<{ released: true }>(API_URL.releaseHold, { holdId });

// Checks the payment signature and saves the booking. Returns the new appointment's id.
export const verifyPayment = (payment: RazorpaySuccess, holdId: string, booking: BookingInput) =>
  send<{ appointmentId: string }>(API_URL.verifyPayment, { ...payment, holdId, booking });

// Open start times for every bookable day, keyed by date.
export async function fetchAvailability(): Promise<ApiResult<{ days: Record<string, string[]> }>> {
  try {
    const response = await fetch(API_URL.slots.url, { method: API_URL.slots.method, cache: "no-store" });
    return await response.json();
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  }
}
