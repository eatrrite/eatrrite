import axios from "axios";
import { API_URL } from "@/constants/API";

// Send the contact form to the team
export async function sendEnquiry(payload) {
  const res = await axios({ url: API_URL.SEND_ENQUIRY.url, method: API_URL.SEND_ENQUIRY.type, data: payload });
  return res.data;
}
