import axios from "axios";
import { API_URL } from "@/constants/API";

// Get all leads
export async function fetchLeads() {
  const res = await axios({ url: API_URL.GET_LEADS.url, method: API_URL.GET_LEADS.type });
  return res.data;
}

// Create a lead
export async function createLead(payload) {
  const res = await axios({ url: API_URL.CREATE_LEAD.url, method: API_URL.CREATE_LEAD.type, data: payload });
  return res.data;
}

// Update a lead
export async function updateLead(id, payload) {
  const res = await axios({ url: `${API_URL.UPDATE_LEAD.url}/${id}`, method: API_URL.UPDATE_LEAD.type, data: payload });
  return res.data;
}

// Delete leads, with their appointments
export async function deleteLeads(ids) {
  const res = await axios({ url: API_URL.DELETE_LEADS.url, method: API_URL.DELETE_LEADS.type, data: { ids } });
  return res.data;
}
