// Every API route of the site, in one place: its address and HTTP method.
// Each route's code is in app/<url>/route.ts. Page addresses: constants/routes.ts.
// Sign-in and admin changes are server actions (features/*/services/*Actions.ts), not API routes.

type ApiRoute = { url: string; method: "GET" | "POST" };

// The start of every API address. robots.txt keeps search engines out of it.
export const API_ROOT = "/api";

export const API_URL = {
  /** Booking form: open start times for every bookable day. */
  slots: { url: "/api/slots", method: "GET" },
  /** Booking form: checks the slot, holds it for 15 minutes and creates the Razorpay order. */
  startBooking: { url: "/api/appointments", method: "POST" },
  /** Booking form: frees the held slot after the payment was closed or failed. */
  releaseHold: { url: "/api/appointments/release", method: "POST" },
  /** Booking form: checks the Razorpay signature and saves the booking. */
  verifyPayment: { url: "/api/payments/verify", method: "POST" },
  /** Called by Razorpay: confirms a paid booking if the visitor closed the tab. */
  paymentWebhook: { url: "/api/payments/webhook", method: "POST" },
  /** Called by the cron every 15 minutes, with Authorization: Bearer CRON_SECRET. */
  questionnaireReminders: { url: "/api/cron/questionnaire-reminders", method: "GET" },
  /** Called by Cosmic after a publish, with the x-webhook-secret header. */
  cmsRevalidate: { url: "/api/cms/revalidate", method: "POST" },
} as const satisfies Record<string, ApiRoute>;
