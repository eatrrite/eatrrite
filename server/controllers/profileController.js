import { pool } from "../lib/db";
import { isPhoneNumber } from "../utils/phone";
import { cleanText } from "../utils/validate";

const MAX_MOBILE = 20;
const MAX_ADDRESS = 200;

// Get the signed-in admin's profile. The first visit makes it
export async function getProfile(_req, res) {
  const { id, name, email } = res.locals.admin;
  await pool.query("INSERT INTO er_profiles (id, name, email) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING", [
    id,
    name || email,
    email,
  ]);
  const { rows } = await pool.query("SELECT id, name, email, mobile, address FROM er_profiles WHERE id = $1", [id]);
  res.json(rows[0]);
}

// Save the admin's name, mobile and address. The email is the login, so it does not change here
export async function updateProfile(req, res) {
  const { id } = res.locals.admin;
  const name = cleanText(req.body.name);
  const mobile = cleanText(req.body.mobile);
  const address = cleanText(req.body.address);
  if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Enter your full name." });
  if (mobile.length > MAX_MOBILE) return res.status(400).json({ error: `Keep it under ${MAX_MOBILE} characters.` });
  if (mobile && !isPhoneNumber(mobile)) return res.status(400).json({ error: "Enter a valid mobile number." });
  if (address.length > MAX_ADDRESS) return res.status(400).json({ error: `Keep it under ${MAX_ADDRESS} characters.` });

  const { rows } = await pool.query(
    "UPDATE er_profiles SET name = $1, mobile = $2, address = $3 WHERE id = $4 RETURNING id",
    [name, mobile || null, address || null, id],
  );
  if (!rows.length) return res.status(404).json({ error: "Your profile was not found. Sign in again." });

  // Keep the sign-in account's name the same
  await pool.query(`UPDATE neon_auth."user" SET name = $1 WHERE id = $2`, [name, id]);
  res.json({ success: true });
}
