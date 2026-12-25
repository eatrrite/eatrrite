import { isAdminEmail } from "./adminEmails";
import { pool } from "./db";

const SESSION_ENDED = "Your session has ended. Please sign in again.";

// Lets only signed-in admins through, and puts the admin and the token in res.locals
export async function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: SESSION_ENDED });

  // Neon Auth keeps its users and sessions in this same database
  const { rows } = await pool.query(
    `SELECT u.id, u.email, u.name, s."expiresAt" < now() + interval '6 days' AS "needsRenewal"
     FROM neon_auth.session s JOIN neon_auth."user" u ON u.id = s."userId"
     WHERE s.token = $1 AND s."expiresAt" > now()`,
    [token],
  );
  const admin = rows[0];
  if (!admin || !isAdminEmail(admin.email)) return res.status(401).json({ error: SESSION_ENDED });

  // A session lasts 7 days from the last visit, so an admin who comes every day stays signed in
  if (admin.needsRenewal) {
    await pool.query(`UPDATE neon_auth.session SET "expiresAt" = now() + interval '7 days' WHERE token = $1`, [token]);
  }

  res.locals.admin = { id: admin.id, email: admin.email, name: admin.name ?? "" };
  res.locals.token = token;
  next();
}
