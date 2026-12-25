import { getQuestions } from "../lib/bookingConfig";
import { pool } from "../lib/db";
import { checkLead } from "../utils/checkLead";
import { cleanIds } from "../utils/cleanIds";
import { ageLimits } from "../utils/questionnaire";
import { isUuid } from "../utils/validate";

// Get all leads, last changed first
export async function getLeads(_req, res) {
  const { rows } = await pool.query(
    `SELECT id, name, phone, email, age, gender, profession, address,
       (SELECT count(*)::int FROM er_appointments WHERE lead_id = er_leads.id) AS "appointmentCount",
       created_at AS "createdAt", updated_at AS "updatedAt"
     FROM er_leads ORDER BY updated_at DESC`,
  );
  res.json(rows);
}

// Create a lead
export async function createLead(req, res) {
  const { lead, error } = checkLead(req.body, ageLimits(await getQuestions()));
  if (error) return res.status(400).json({ error });

  const { rows } = await pool.query(
    `INSERT INTO er_leads (name, phone, email, age, gender, profession, address)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [lead.name, lead.phone, lead.email, lead.age, lead.gender, lead.profession, lead.address],
  );
  res.status(201).json(rows[0]);
}

// Update a lead
export async function updateLead(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) return res.status(404).json({ error: "This lead could not be found." });
  const { lead, error } = checkLead(req.body, ageLimits(await getQuestions()));
  if (error) return res.status(400).json({ error });

  const { rows } = await pool.query(
    `UPDATE er_leads SET name = $1, phone = $2, email = $3, age = $4, gender = $5, profession = $6, address = $7
     WHERE id = $8 RETURNING id`,
    [lead.name, lead.phone, lead.email, lead.age, lead.gender, lead.profession, lead.address, id],
  );
  if (!rows.length) return res.status(404).json({ error: "This lead was deleted. Close the form and add it again." });
  res.json(rows[0]);
}

// Delete leads. The database deletes their appointments too (on delete cascade)
export async function deleteLeads(req, res) {
  const { ids, error } = cleanIds(req.body.ids);
  if (error) return res.status(400).json({ error });

  await pool.query("DELETE FROM er_leads WHERE id = ANY($1::uuid[])", [ids]);
  res.json({ success: true });
}
