import axios from "axios";
import { endSession, getSession } from "@/lib/session";

// Browser requests only. Next's own server calls axios without a login (services/cms, getBookingConfig).

// Every request of a signed-in admin carries the login token
axios.interceptors.request.use((config) => {
  const token = getSession()?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A failed request throws an error with the server's own message, ready to show in a toast
axios.interceptors.response.use(undefined, (error) => {
  const { response, config } = error;

  // The server no longer accepts this login
  if (response?.status === 401 && config.headers.Authorization) endSession();

  const message = response?.data?.error ?? "Network error. Please check your connection and try again.";
  throw new Error(message, { cause: error });
});
