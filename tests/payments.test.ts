import { beforeEach, describe, expect, mock, test } from "bun:test";
import { createHmac } from "node:crypto";
import * as nextServer from "next/server";
import type { BookingInput } from "@/features/appointment/types/booking";

// The money path: the verify route, the Razorpay webhook, late payments and repeated confirms.
// The database and the messages are replaced with the small fakes below, so nothing is saved or sent.

process.env.RAZORPAY_KEY_SECRET = "test-key-secret";
process.env.RAZORPAY_WEBHOOK_SECRET = "test-webhook-secret";

const BOOKING: BookingInput = { name: "Asha Rao", email: "asha@example.com", phone: "9812345670", service: "Gut Health", date: "2026-11-09", time: "12:00" };

const holds = new Map<string, BookingInput>();
const appointments = new Map<string, { id: string; date: string; time: string }>();
const sent: string[] = [];

mock.module("next/server", () => ({ ...nextServer, after: (task: () => unknown) => task() }));
mock.module("@/features/appointment/services/bookingConfig", () => ({ getBookingSettings: async () => ({ blockMinutes: 45 }) }));
mock.module("@/features/appointment/services/bookingDb", () => ({
  bookingForOrder: async (orderId: string) => holds.get(orderId) ?? null,
  deleteHold: async (orderId: string) => holds.delete(orderId),
}));
mock.module("@/features/appointment/services/paidAppointment", () => ({
  appointmentForPayment: async (paymentId: string) => appointments.get(paymentId)?.id ?? null,
  saveAppointment: async (booking: BookingInput, paymentId: string) => {
    const existing = appointments.get(paymentId);
    if (existing) return { id: existing.id, created: false };
    const taken = [...appointments.values()].some((item) => item.date === booking.date && item.time === booking.time);
    if (taken) return null;
    appointments.set(paymentId, { id: `appointment-${paymentId}`, date: booking.date, time: booking.time });
    return { id: `appointment-${paymentId}`, created: true };
  },
}));
mock.module("@/features/appointment/messages/bookingEmails", () => ({
  sendQuestionnaireEmail: async () => sent.push("questionnaire email"),
  sendPaidNotBookedEmail: async () => sent.push("team alert"),
}));
mock.module("@/features/appointment/messages/bookingWhatsApp", () => ({
  sendBookingConfirmedWhatsApp: async () => sent.push("booking whatsapp"),
}));

const { POST: verifyRoute } = await import("@/app/api/payments/verify/route");
const { POST: webhookRoute } = await import("@/app/api/payments/webhook/route");

const sign = (text: string, secret: string) => createHmac("sha256", secret).update(text).digest("hex");
const post = (body: string, headers: Record<string, string> = {}) => new Request("http://localhost/test", { method: "POST", body, headers });

async function verify(orderId: string, paymentId: string, extra: object = {}) {
  const razorpay_signature = sign(`${orderId}|${paymentId}`, "test-key-secret");
  const response = await verifyRoute(post(JSON.stringify({ razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature, ...extra })));
  return { status: response.status, body: await response.json() };
}

async function webhook(orderId: string, paymentId: string, event = "payment.captured") {
  const body = JSON.stringify({ event, payload: { payment: { entity: { id: paymentId, order_id: orderId } } } });
  const response = await webhookRoute(post(body, { "x-razorpay-signature": sign(body, "test-webhook-secret") }));
  return { status: response.status, body: await response.json() };
}

beforeEach(() => {
  holds.clear();
  appointments.clear();
  sent.length = 0;
  holds.set("order_1", BOOKING);
});

describe("verify", () => {
  test("a paid order becomes an appointment and sends both messages once", async () => {
    expect(await verify("order_1", "pay_1")).toEqual({ status: 200, body: { ok: true, appointmentId: "appointment-pay_1" } });
    expect(sent).toEqual(["questionnaire email", "booking whatsapp"]);
  });

  test("the slot comes from our booking, not from the browser", async () => {
    await verify("order_1", "pay_1", { booking: { ...BOOKING, time: "20:30" }, holdId: "someone-else" });
    expect(appointments.get("pay_1")?.time).toBe("12:00");
  });

  test("a wrong signature, missing fields and broken JSON are refused", async () => {
    expect((await verify("order_1", "pay_1", { razorpay_signature: "wrong" })).status).toBe(400);
    for (const body of ["{}", "null", "[]", "not json"]) expect((await verifyRoute(post(body))).status).toBe(400);
    expect(appointments.size).toBe(0);
  });
});

describe("webhook", () => {
  test("books when the customer closed the tab", async () => {
    expect((await webhook("order_1", "pay_1")).body).toEqual({ ok: true, status: "confirmed" });
    expect(sent).toHaveLength(2);
  });

  test("a wrong signature is refused and other events are ignored", async () => {
    expect((await webhookRoute(post("{}", { "x-razorpay-signature": "wrong" }))).status).toBe(400);
    expect((await webhook("order_1", "pay_1", "payment.failed")).body).toEqual({ ok: true, ignored: "payment.failed" });
    expect(appointments.size).toBe(0);
  });

  test("an order this site did not create changes nothing", async () => {
    expect((await webhook("order_other", "pay_9")).body).toEqual({ ok: true, status: "unknown-order" });
    expect(sent).toEqual([]);
  });
});

test("page and webhook confirming the same payment make one appointment and one set of messages", async () => {
  await webhook("order_1", "pay_1");
  await webhook("order_1", "pay_1", "order.paid");
  expect((await verify("order_1", "pay_1")).body.appointmentId).toBe("appointment-pay_1");
  expect(appointments.size).toBe(1);
  expect(sent).toHaveLength(2);
});

test("a late payment for a slot someone else booked alerts the team once", async () => {
  appointments.set("pay_other", { id: "other", date: BOOKING.date, time: BOOKING.time });
  expect((await webhook("order_1", "pay_1")).body).toEqual({ ok: true, status: "taken" });
  await webhook("order_1", "pay_1", "order.paid");
  expect(sent).toEqual(["team alert"]);
});
