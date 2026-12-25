import axios from "axios";
import { API_URL } from "@/constants/API";

// Get the 5 newest leads
export async function fetchRecentLeads() {
  const res = await axios({ url: API_URL.GET_RECENT_LEADS.url, method: API_URL.GET_RECENT_LEADS.type });
  return res.data;
}

// Count the leads, appointments and open to-dos
export async function fetchCounts() {
  const res = await axios({ url: API_URL.GET_COUNTS.url, method: API_URL.GET_COUNTS.type });
  return res.data;
}
