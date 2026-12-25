import { pool } from "../lib/db";

// Get the 5 leads changed last, with the date of their latest appointment
export async function getRecentLeads(_req, res) {
  const { rows } = await pool.query(
    `SELECT id, name, (SELECT max(date) FROM er_appointments WHERE lead_id = er_leads.id) AS "lastAppointment"
     FROM er_leads ORDER BY updated_at DESC LIMIT 5`,
  );
  res.json(rows);
}

// Get the three numbers on the Account page
export async function getCounts(_req, res) {
  const { rows } = await pool.query(
    `SELECT (SELECT count(*)::int FROM er_leads) AS leads,
       (SELECT count(*)::int FROM er_appointments) AS appointments,
       (SELECT count(*)::int FROM er_todos WHERE NOT done) AS "openTodos"`,
  );
  res.json(rows[0]);
}
