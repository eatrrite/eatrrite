import axios from "axios";
import { API_URL } from "@/constants/API";

// Get all appointments
export async function fetchAppointments() {
  const res = await axios({ url: API_URL.GET_APPOINTMENTS.url, method: API_URL.GET_APPOINTMENTS.type });
  return res.data;
}

// Create an appointment
export async function createAppointment(payload) {
  const res = await axios({ url: API_URL.CREATE_APPOINTMENT.url, method: API_URL.CREATE_APPOINTMENT.type, data: payload });
  return res.data;
}

// Update an appointment
export async function updateAppointment(id, payload) {
  const res = await axios({ url: `${API_URL.UPDATE_APPOINTMENT.url}/${id}`, method: API_URL.UPDATE_APPOINTMENT.type, data: payload });
  return res.data;
}

// Delete appointments
export async function deleteAppointments(ids) {
  const res = await axios({ url: API_URL.DELETE_APPOINTMENTS.url, method: API_URL.DELETE_APPOINTMENTS.type, data: { ids } });
  return res.data;
}

// Mark appointments completed
export async function completeAppointments(ids) {
  const res = await axios({ url: API_URL.COMPLETE_APPOINTMENTS.url, method: API_URL.COMPLETE_APPOINTMENTS.type, data: { ids } });
  return res.data;
}

// Mark an appointment paid or refunded
export async function updatePayment(id, status) {
  const res = await axios({ url: `${API_URL.UPDATE_PAYMENT.url}/${id}/payment`, method: API_URL.UPDATE_PAYMENT.type, data: { status } });
  return res.data;
}

// Create a Google Meet link
export async function createMeetLink(id) {
  const res = await axios({ url: `${API_URL.CREATE_MEET_LINK.url}/${id}/meet-link`, method: API_URL.CREATE_MEET_LINK.type });
  return res.data;
}

// Get one appointment's questionnaire
export async function fetchQuestionnaire(id) {
  const res = await axios({ url: `${API_URL.GET_QUESTIONNAIRE.url}/${id}/questionnaire`, method: API_URL.GET_QUESTIONNAIRE.type });
  return res.data;
}

// Save the answers filled in for the lead
export async function updateQuestionnaire(id, answers) {
  const res = await axios({ url: `${API_URL.UPDATE_QUESTIONNAIRE.url}/${id}/questionnaire`, method: API_URL.UPDATE_QUESTIONNAIRE.type, data: { answers } });
  return res.data;
}
