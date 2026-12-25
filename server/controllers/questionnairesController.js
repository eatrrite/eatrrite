import { getQuestions } from "../lib/bookingConfig";
import { pool } from "../lib/db";
import { applyLeadToQuestionnaire, checkQuestionnaire } from "../utils/questionnaire";
import { isUuid } from "../utils/validate";

// The answers are health details: they are read only for the one appointment that is open, and never logged

const NOT_FOUND = "This appointment could not be found.";

// The lead and the saved answers of an appointment, or undefined
async function findQuestionnaire(id) {
  if (!isUuid(id)) return undefined;
  const { rows } = await pool.query(
    `SELECT l.name, l.phone, l.age, l.gender, a.questionnaire
     FROM er_appointments a JOIN er_leads l ON l.id = a.lead_id WHERE a.id = $1`,
    [id],
  );
  return rows[0];
}

// Get one appointment's answers, its lead and the questions
export async function getQuestionnaire(req, res) {
  const row = await findQuestionnaire(req.params.id);
  if (!row) return res.status(404).json({ error: NOT_FOUND });

  const { questionnaire, ...person } = row;
  // Name, age and gender always follow the lead, who may have changed since
  res.json({ person, questions: await getQuestions(), answers: applyLeadToQuestionnaire(questionnaire, person) });
}

// Save the answers. Only a finished questionnaire: the lead's own link opens only while it is empty
export async function updateQuestionnaire(req, res) {
  const lead = await findQuestionnaire(req.params.id);
  if (!lead) return res.status(404).json({ error: NOT_FOUND });

  const { name, age, gender } = lead;
  if (!age || !gender) return res.status(400).json({ error: "Add the lead's age and gender first." });
  const checked = checkQuestionnaire({ name, age, gender, answers: req.body.answers }, await getQuestions());
  if (!checked.ok) return res.status(400).json({ error: checked.error });

  await pool.query("UPDATE er_appointments SET questionnaire = $1 WHERE id = $2", [
    JSON.stringify(checked.data.answers),
    req.params.id,
  ]);
  res.json({ success: true });
}
