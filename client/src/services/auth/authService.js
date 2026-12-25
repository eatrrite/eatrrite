import axios from "axios";
import { API_URL } from "@/constants/API";

// Log in. Returns the session: { token, user }
export async function login(payload) {
  const res = await axios({ url: API_URL.LOGIN.url, method: API_URL.LOGIN.type, data: payload });
  return res.data;
}

// Create an admin account. Returns the session
export async function signup(payload) {
  const res = await axios({ url: API_URL.SIGNUP.url, method: API_URL.SIGNUP.type, data: payload });
  return res.data;
}

// Email a password reset link
export async function requestPasswordReset(payload) {
  const res = await axios({ url: API_URL.FORGOT_PASSWORD.url, method: API_URL.FORGOT_PASSWORD.type, data: payload });
  return res.data;
}

// Set the new password with the token of the reset link
export async function resetPassword(payload) {
  const res = await axios({ url: API_URL.RESET_PASSWORD.url, method: API_URL.RESET_PASSWORD.type, data: payload });
  return res.data;
}

// End the session on the server
export async function logout() {
  const res = await axios({ url: API_URL.LOGOUT.url, method: API_URL.LOGOUT.type });
  return res.data;
}

// Email a password reset link to the signed-in admin
export async function sendMyResetLink() {
  const res = await axios({ url: API_URL.SEND_MY_RESET_LINK.url, method: API_URL.SEND_MY_RESET_LINK.type });
  return res.data;
}
