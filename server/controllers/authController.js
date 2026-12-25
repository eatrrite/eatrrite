import { isAdminEmail } from "../lib/adminEmails";
import { CLIENT_ORIGINS, SITE_URL } from "../lib/clientOrigins";
import { pool } from "../lib/db";
import { callNeonAuth } from "../lib/neonAuth";
import { cleanText, isEmail } from "../utils/validate";

const MIN_PASSWORD = 8;

// A password is never trimmed. Anything that is not text becomes ""
function passwordText(value) {
  return typeof value === "string" ? value : "";
}

// What the client keeps while someone is signed in
function toSession({ token, user }) {
  return { token, user: { id: user.id, name: user.name, email: user.email } };
}

// Emails a one-time link that opens the reset page of the website the request came from
function sendResetLink(req, email) {
  const { origin } = req.headers;
  const site = CLIENT_ORIGINS.includes(origin) ? origin : SITE_URL;
  return callNeonAuth("/request-password-reset", { email, redirectTo: `${site}/admin/reset-password` });
}

// Sign in with email and password. A wrong password is a 400, because a 401 means "session ended"
export async function login(req, res) {
  const email = cleanText(req.body.email).toLowerCase();
  const password = passwordText(req.body.password);
  if (!email || !password) return res.status(400).json({ error: "Enter your email and password." });
  if (!isAdminEmail(email)) return res.status(403).json({ error: "This email does not have admin access." });

  const { data, error } = await callNeonAuth("/sign-in/email", { email, password });
  if (error) return res.status(400).json({ error });
  res.json(toSession(data));
}

// Create an admin account
export async function signup(req, res) {
  const name = cleanText(req.body.name);
  const email = cleanText(req.body.email).toLowerCase();
  const password = passwordText(req.body.password);
  if (name.length < 2) return res.status(400).json({ error: "Enter your full name." });
  if (!isAdminEmail(email)) return res.status(403).json({ error: "This email cannot create an admin account." });
  if (password.length < MIN_PASSWORD) return res.status(400).json({ error: "Use a password of at least 8 characters." });

  const { data, error } = await callNeonAuth("/sign-up/email", { name, email, password });
  if (error) return res.status(400).json({ error });
  res.status(201).json(toSession(data));
}

// "Forgot password?". Every email gets the same answer, so nobody learns which emails have an account
export async function forgotPassword(req, res) {
  const email = cleanText(req.body.email).toLowerCase();
  if (!isEmail(email)) return res.status(400).json({ error: "Enter your email address." });

  if (isAdminEmail(email)) {
    try {
      const { error } = await sendResetLink(req, email);
      if (error) console.error("Password reset email failed:", error);
    } catch (error) {
      console.error("Password reset email failed:", error.message);
    }
  }
  res.json({ success: true });
}

// Set a new password with the token from the email link
export async function resetPassword(req, res) {
  const token = cleanText(req.body.token);
  const password = passwordText(req.body.password);
  if (!token) return res.status(400).json({ error: "This reset link is not valid. Ask for a new one." });
  if (password.length < MIN_PASSWORD) return res.status(400).json({ error: "Use a password of at least 8 characters." });
  if (password !== req.body.confirm) return res.status(400).json({ error: "The two passwords do not match." });

  const { error } = await callNeonAuth("/reset-password", { newPassword: password, token });
  if (error) return res.status(400).json({ error: "This reset link has expired or was already used. Ask for a new one." });
  res.json({ success: true });
}

// Sign out on this device
export async function logout(_req, res) {
  await pool.query("DELETE FROM neon_auth.session WHERE token = $1", [res.locals.token]);
  res.json({ success: true });
}

// "Reset password" on the Account page: email the link to the signed-in admin
export async function sendMyResetLink(req, res) {
  const { email } = res.locals.admin;
  const { error } = await sendResetLink(req, email);
  if (error) {
    console.error("Password reset email failed:", error);
    return res.status(502).json({ error: "Could not send the reset link." });
  }
  res.json({ email });
}
