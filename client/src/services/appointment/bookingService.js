import axios from "axios";
import { API_URL } from "@/constants/API";

// Get the booking rules, weekly hours, services and questions
export async function fetchBookingConfig() {
  const res = await axios({ url: API_URL.GET_BOOKING_CONFIG.url, method: API_URL.GET_BOOKING_CONFIG.type });
  return res.data;
}

// Open start times for every bookable day, keyed by date
export async function fetchSlots() {
  const res = await axios({ url: API_URL.GET_SLOTS.url, method: API_URL.GET_SLOTS.type });
  return res.data;
}

// Check the slot, hold it and create the Razorpay order
export async function startBooking(payload) {
  const res = await axios({ url: API_URL.START_BOOKING.url, method: API_URL.START_BOOKING.type, data: payload });
  return res.data;
}

// Free a held slot after the payment was closed or failed
export async function releaseHold(holdId) {
  const res = await axios({ url: API_URL.RELEASE_HOLD.url, method: API_URL.RELEASE_HOLD.type, data: { holdId } });
  return res.data;
}

// Check the payment signature and save the booking
export async function verifyPayment(payment) {
  const res = await axios({ url: API_URL.VERIFY_PAYMENT.url, method: API_URL.VERIFY_PAYMENT.type, data: payment });
  return res.data;
}

// Get one booking for its confirmation page
export async function fetchBooking(id) {
  const res = await axios({ url: `${API_URL.GET_BOOKING.url}/${id}`, method: API_URL.GET_BOOKING.type });
  return res.data;
}

// Save the customer's questionnaire. The answer holds the Google Meet link
export async function submitQuestionnaire(id, payload) {
  const res = await axios({ url: `${API_URL.SUBMIT_QUESTIONNAIRE.url}/${id}/questionnaire`, method: API_URL.SUBMIT_QUESTIONNAIRE.type, data: payload });
  return res.data;
}
