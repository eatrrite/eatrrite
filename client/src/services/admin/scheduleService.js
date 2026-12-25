import axios from "axios";
import { API_URL } from "@/constants/API";

// Save the weekly hours
export async function updateSchedule(days) {
  const res = await axios({ url: API_URL.UPDATE_SCHEDULE.url, method: API_URL.UPDATE_SCHEDULE.type, data: { days } });
  return res.data;
}

// Get the start times hidden from the website
export async function fetchHiddenSlots() {
  const res = await axios({ url: API_URL.GET_HIDDEN_SLOTS.url, method: API_URL.GET_HIDDEN_SLOTS.type });
  return res.data;
}

// Hide a start time from the website, or show it again
export async function updateHiddenSlot(payload) {
  const res = await axios({ url: API_URL.UPDATE_HIDDEN_SLOT.url, method: API_URL.UPDATE_HIDDEN_SLOT.type, data: payload });
  return res.data;
}
