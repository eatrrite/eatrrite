import { afterAll, beforeAll, beforeEach, describe, expect, test } from "bun:test";
import { createHmac } from "node:crypto";
import express from "express";

import { appointments, BOOKING, holds, sent } from "./paymentFakes";

// The money path: the verify request, the Razorpay webhook, late payments and repeated confirms.
// The database and the messages are replaced with the small fakes in paymentFakes.js, so nothing is saved or sent.

const { default: payments } = await import("../routes/payments");

let server;
beforeAll(() => {
  const app = express();
  app.use(express.json({ verify: (req, _res, rawBody) => { req.rawBody = rawBody; } }));
  app.use("/payments", payments);
  server = app.listen(0);
});
afterAll(() => server.close());

const sign = (text, secret) => createHmac("sha256", secret).update(text).digest("hex");

async function post(path, body, headers = {}) {
  const response = await fetch(`http://localhost:${server.address().port}/payments/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body,
  });
  return { status: response.status, body: await response.json() };
}

function verify(orderId, paymentId, extra = {}) {
  const razorpay_signature = sign(`${orderId}|${paymentId}`, "test-key-secret");
  return post("verify", JSON.stringify({ razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature, ...extra }));
}

function webhook(orderId, paymentId, event = "payment.captured") {
  const body = JSON.stringify({ event, payload: { payment: { entity: { id: paymentId, order_id: orderId } } } });
  return post("webhook", body, { "x-razorpay-signature": sign(body, "test-webhook-secret") });
}

beforeEach(() => {
  holds.clear();
  appointments.clear();
  sent.length = 0;
  holds.set("order_1", BOOKING);
});

describe("verify", () => {
  test("a paid order becomes an appointment and sends the booking messages once", async () => {
    expect(await verify("order_1", "pay_1")).toEqual({ status: 200, body: { appointmentId: "appointment-pay_1" } });
    expect(sent).toEqual(["booking messages"]);
  });

  test("the slot comes from our booking, not from the browser", async () => {
    await verify("order_1", "pay_1", { booking: { ...BOOKING, time: "20:30" }, holdId: "someone-else" });
    expect(appointments.get("pay_1")?.time).toBe("12:00");
  });

  test("a wrong signature and missing fields are refused", async () => {
    expect((await verify("order_1", "pay_1", { razorpay_signature: "wrong" })).status).toBe(400);
    expect((await post("verify", "{}")).status).toBe(400);
    expect(appointments.size).toBe(0);
  });

  test("a paid order this site does not know asks the customer to contact us", async () => {
    expect((await verify("order_other", "pay_9")).status).toBe(500);
  });

  test("an empty key secret never accepts a payment", async () => {
    process.env.RAZORPAY_KEY_SECRET = "";
    const razorpay_signature = createHmac("sha256", "").update("order_1|pay_1").digest("hex");
    expect((await verify("order_1", "pay_1", { razorpay_signature })).status).toBe(500);
    process.env.RAZORPAY_KEY_SECRET = "test-key-secret";
    expect(appointments.size).toBe(0);
  });
});

describe("webhook", () => {
  test("books when the customer closed the tab", async () => {
    expect((await webhook("order_1", "pay_1")).body).toEqual({ ok: true, status: "confirmed" });
    expect(sent).toEqual(["booking messages"]);
  });

  test("a wrong signature is refused and other events are ignored", async () => {
    expect((await post("webhook", "{}", { "x-razorpay-signature": "wrong" })).status).toBe(400);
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
  expect(sent).toEqual(["booking messages"]);
});

test("a late payment for a slot someone else booked alerts the team once", async () => {
  appointments.set("pay_other", { id: "other", date: BOOKING.date, time: BOOKING.time });
  expect((await webhook("order_1", "pay_1")).body).toEqual({ ok: true, status: "taken" });
  await webhook("order_1", "pay_1", "order.paid");
  expect(sent).toEqual(["team alert"]);
});
