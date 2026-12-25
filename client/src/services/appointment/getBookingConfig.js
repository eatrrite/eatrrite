import axios from "axios";
import { cacheLife } from "next/cache";
import { API_URL } from "@/constants/API";

const TIMEOUT_MS = 5000;

// The booking rules, weekly hours and services for a page rendered on the server. Kept for a few
// minutes, so most visits do not wait for the API. A failed read throws and is never kept.
export async function getBookingConfig() {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });
  const res = await axios({ url: API_URL.GET_BOOKING_CONFIG.url, method: API_URL.GET_BOOKING_CONFIG.type, timeout: TIMEOUT_MS });
  return res.data;
}
