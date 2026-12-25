import { mock } from "bun:test";

// Stand-ins for the database and the messages in payments.test.js. Import this before the payment routes.

export const BOOKING = { name: "Asha Rao", email: "asha@example.com", phone: "9812345670", service: "Gut Health", date: "2026-11-09", time: "12:00" };

export const holds = new Map();
export const appointments = new Map();
export const sent = [];

mock.module("../lib/bookingConfig", () => ({ getBookingSettings: async () => ({ blockMinutes: 45 }) }));
mock.module("../lib/slotHolds", () => ({
  getBookingForOrder: async (orderId) => holds.get(orderId) ?? null,
  deleteHold: async (orderId) => holds.delete(orderId),
}));
mock.module("../lib/paidAppointments", () => ({
  getAppointmentForPayment: async (paymentId) => appointments.get(paymentId)?.id ?? null,
  savePaidAppointment: async (booking, paymentId) => {
    const existing = appointments.get(paymentId);
    if (existing) return { id: existing.id, created: false };
    const taken = [...appointments.values()].some((item) => item.date === booking.date && item.time === booking.time);
    if (taken) return null;
    appointments.set(paymentId, { id: `appointment-${paymentId}`, date: booking.date, time: booking.time });
    return { id: `appointment-${paymentId}`, created: true };
  },
}));
mock.module("../messages/booking/bookingEvents", () => ({
  sendBookingConfirmedMessages: async () => sent.push("booking messages"),
}));
mock.module("../messages/booking/teamBookingEmails", () => ({
  sendPaidNotBookedEmail: async () => sent.push("team alert"),
}));
